const passport = require('passport');
const LocalStrategy = require('passport-local').Strategy;
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const User = require('../models/User');
const Organization = require('../models/Organization');
const OrganizationMember = require('../models/OrganizationMember');

const initializePassport = () => {
  // Local Strategy
  passport.use(new LocalStrategy({
    usernameField: 'email',
    passwordField: 'password'
  }, async (email, password, done) => {
    try {
      const user = await User.findOne({ email, is_active: true });

      if (!user) {
        return done(null, false, { message: 'Invalid email or password' });
      }

      if (!user.password_hash) {
        return done(null, false, { message: 'Please sign in with Google' });
      }

      const isValidPassword = await user.comparePassword(password);
      if (!isValidPassword) {
        return done(null, false, { message: 'Invalid email or password' });
      }

      // Update last login
      user.last_login = new Date();
      await user.save();

      return done(null, user);
    } catch (error) {
      return done(error);
    }
  }));

  // Google Strategy
  const callbackURL = (process.env.BACKEND_URL || 'http://localhost:5000') + '/api/auth/google/callback';
  passport.use(new GoogleStrategy({
    clientID: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackURL: callbackURL
  }, async (accessToken, refreshToken, profile, done) => {
    try {
      // Check if user already exists with Google ID
      let user = await User.findOne({ google_id: profile.id });

      if (user) {
        user.last_login = new Date();
        await user.save();
        return done(null, user);
      }

      // Check if user exists with same email
      user = await User.findOne({ email: profile.emails[0].value });

      if (user) {
        // Update existing user with Google ID
        user.google_id = profile.id;
        user.avatar_url = profile.photos[0]?.value;
        user.last_login = new Date();
        await user.save();
        return done(null, user);
      }

      // Create new user
      const newUser = await createUserFromGoogle(profile);
      return done(null, newUser);
    } catch (error) {
      return done(error);
    }
  }));

  // Serialize user for session
  passport.serializeUser((user, done) => {
    done(null, user._id);
  });

  // Deserialize user from session
  passport.deserializeUser(async (id, done) => {
    try {
      const user = await User.findById(id).where('is_active').equals(true);
      done(null, user);
    } catch (error) {
      done(error);
    }
  });
};

const createUserFromGoogle = async (profile) => {
  let createdUser;
  const session = await User.startSession();
  
  try {
    await session.withTransaction(async () => {
      // Create user
      const user = new User({
        username: profile.emails[0].value.split('@')[0] + '_' + Date.now(),
        email: profile.emails[0].value,
        first_name: profile.name.givenName,
        last_name: profile.name.familyName,
        google_id: profile.id,
        avatar_url: profile.photos[0]?.value,
        credits: 1000,
        last_login: new Date()
      });

      await user.save({ session });

      // Create default organization
      const organization = new Organization({
        name: `${user.first_name}'s Organization`,
        description: `Default organization for ${user.first_name} ${user.last_name}`,
        slug: user.username + '_org_' + Date.now(),
        created_by: user._id
      });

      await organization.save({ session });

      // Add user as admin to organization
      const member = new OrganizationMember({
        organization_id: organization._id,
        user_id: user._id,
        role: 'admin'
      });

      await member.save({ session });

      createdUser = user;
      return user;
    });
  } catch (error) {
    throw error;
  } finally {
    await session.endSession();
  }

  // Return the created user
  return createdUser;
};

module.exports = {
  initializePassport,
  createUserFromGoogle
};