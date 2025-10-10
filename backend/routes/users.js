const express = require('express');
const User = require('../models/User');
const OrganizationMember = require('../models/OrganizationMember');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Get user profile
router.get('/profile', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).where('is_active').equals(true);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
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
    console.error('Get profile error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Update user profile
router.put('/profile', authenticateToken, async (req, res) => {
  try {
    const { firstName, lastName, avatarUrl } = req.body;

    const user = await User.findByIdAndUpdate(
      req.user.id,
      {
        first_name: firstName,
        last_name: lastName,
        avatar_url: avatarUrl,
        updated_at: new Date()
      },
      { new: true, runValidators: true }
    ).where('is_active').equals(true);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const userObj = user.toObject();
    delete userObj.password_hash;

    res.json({ user: userObj });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Get user credits
router.get('/credits', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.id)
      .select('credits')
      .where('is_active').equals(true);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({ credits: user.credits });
  } catch (error) {
    console.error('Get credits error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

module.exports = router;