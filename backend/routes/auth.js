const express = require('express');
const passport = require('passport');
const jwt = require('jsonwebtoken');
const Joi = require('joi');
const User = require('../models/User');
const Organization = require('../models/Organization');
const OrganizationMember = require('../models/OrganizationMember');
const { authLimiter, googleAuthLimiter } = require('../middleware/rateLimiter');

const router = express.Router();

// Validation schemas
const registerSchema = Joi.object({
  username: Joi.string().alphanum().min(3).max(50).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
  firstName: Joi.string().max(100).required(),
  lastName: Joi.string().max(100).required()
});

const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required()
});

// Generate JWT token
const generateToken = (user) => {
  if (!user || !user._id || !user.email || !user.username) {
    console.error('Invalid user object for token generation:', user);
    throw new Error('Invalid user object for token generation');
  }
  
  return jwt.sign(
    { 
      id: user._id, 
      email: user.email, 
      username: user.username 
    },
    process.env.JWT_SECRET || 'your-secret-key',
    { expiresIn: '7d' }
  );
};

// Register new user
router.post('/register', authLimiter, async (req, res) => {
  try {
    // Validate input
    const { error, value } = registerSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ 
        message: 'Validation error', 
        errors: error.details.map(d => d.message) 
      });
    }

    const { username, email, password, firstName, lastName } = value;

    // Check if user already exists
    const existingUser = await User.findOne({
      $or: [{ email }, { username }]
    });

    if (existingUser) {
      return res.status(400).json({ 
        message: 'User with this email or username already exists' 
      });
    }

    // Hash password
    const passwordHash = await User.hashPassword(password);

    // Create user and organization in transaction
    const session = await User.startSession();
    
    try {
      await session.withTransaction(async () => {
        // Create user
        const user = new User({
          username,
          email,
          password_hash: passwordHash,
          first_name: firstName,
          last_name: lastName,
          credits: 1000
        });

        await user.save({ session });

        // Create default organization
        const organization = new Organization({
          name: `${firstName}'s Organization`,
          description: `Default organization for ${firstName} ${lastName}`,
          slug: username + '_org_' + Date.now(),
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

        // Generate token
        const token = generateToken(user);

        // Remove password hash from response
        const userObj = user.toObject();
        delete userObj.password_hash;

        res.status(201).json({
          message: 'User created successfully',
          user: userObj,
          organization: organization,
          token
        });
      });
    } finally {
      await session.endSession();
    }

  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Login user
router.post('/login', authLimiter, async (req, res) => {
  try {
    // Validate input
    const { error, value } = loginSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ 
        message: 'Validation error', 
        errors: error.details.map(d => d.message) 
      });
    }

    passport.authenticate('local', { session: false }, (err, user, info) => {
      if (err) {
        return res.status(500).json({ message: 'Internal server error' });
      }
      
      if (!user) {
        return res.status(401).json({ message: info.message });
      }

      // Generate token
      const token = generateToken(user);

      // Remove password hash from response
      const userObj = user.toObject();
      delete userObj.password_hash;

      res.json({
        message: 'Login successful',
        user: userObj,
        token
      });
    })(req, res);

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Google OAuth routes
router.get('/google', googleAuthLimiter, passport.authenticate('google', {
  scope: ['profile', 'email']
}));

router.get('/google/callback', 
  googleAuthLimiter,
  passport.authenticate('google', { session: false }),
  async (req, res) => {
    try {
      const user = req.user;
      
      if (!user) {
        console.error('No user returned from Google authentication');
        return res.redirect(`${process.env.CLIENT_URL || 'http://localhost:3000'}/auth/callback?error=no_user`);
      }
      
      console.log('Google auth successful for user:', user.email);
      
      // Generate token
      const token = generateToken(user);

      // Remove password hash from response
      const userObj = user.toObject ? user.toObject() : user;
      delete userObj.password_hash;

      // Redirect to frontend with token
      const redirectUrl = `${process.env.CLIENT_URL || 'http://localhost:3000'}/auth/callback?token=${token}`;
      res.redirect(redirectUrl);

    } catch (error) {
      console.error('Google auth callback error:', error);
      res.redirect(`${process.env.CLIENT_URL || 'http://localhost:3000'}/auth/callback?error=authentication_failed`);
    }
  }
);

// Verify token endpoint
router.get('/verify', async (req, res) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ message: 'No token provided' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
    
    // Get fresh user data with organization info
    const user = await User.findById(decoded.id).where('is_active').equals(true);
    
    if (!user) {
      return res.status(401).json({ message: 'Invalid token' });
    }

    // Get user's organizations
    const memberships = await OrganizationMember.find({ user_id: user._id, role: 'admin' })
      .populate('organization_id');

    const userObj = user.toObject();
    delete userObj.password_hash;

    if (memberships.length > 0) {
      userObj.default_org_id = memberships[0].organization_id._id;
      userObj.default_org_name = memberships[0].organization_id.name;
    }

    res.json({ user: userObj });

  } catch (error) {
    console.error('Token verification error:', error);
    res.status(401).json({ message: 'Invalid token' });
  }
});

// Logout (client-side token removal)
router.post('/logout', (req, res) => {
  res.json({ message: 'Logout successful' });
});

module.exports = router;