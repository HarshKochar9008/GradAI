const express = require('express');
const Organization = require('../models/Organization');
const OrganizationMember = require('../models/OrganizationMember');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Get all organizations for user
router.get('/', authenticateToken, async (req, res) => {
  try {
    const memberships = await OrganizationMember.find({ user_id: req.user.id })
      .populate('organization_id')
      .populate('user_id', 'username email first_name last_name');

    const organizations = memberships.map(membership => ({
      id: membership.organization_id._id,
      name: membership.organization_id.name,
      description: membership.organization_id.description,
      slug: membership.organization_id.slug,
      role: membership.role,
      created_at: membership.organization_id.created_at,
      updated_at: membership.organization_id.updated_at
    }));

    res.json({ organizations });
  } catch (error) {
    console.error('Get organizations error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Get organization by ID
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    // Check if user is member of organization
    const membership = await OrganizationMember.findOne({
      organization_id: id,
      user_id: req.user.id
    }).populate('organization_id');

    if (!membership) {
      return res.status(404).json({ message: 'Organization not found' });
    }

    res.json({ organization: membership.organization_id });
  } catch (error) {
    console.error('Get organization error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Create new organization
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { name, description } = req.body;

    // Create organization
    const organization = new Organization({
      name,
      description,
      slug: name.toLowerCase().replace(/\s+/g, '-') + '-' + Date.now(),
      created_by: req.user.id
    });

    await organization.save();

    // Add user as admin
    const member = new OrganizationMember({
      organization_id: organization._id,
      user_id: req.user.id,
      role: 'admin'
    });

    await member.save();

    res.status(201).json({ organization });
  } catch (error) {
    console.error('Create organization error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Update organization
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description } = req.body;

    // Check if user is admin
    const membership = await OrganizationMember.findOne({
      organization_id: id,
      user_id: req.user.id,
      role: 'admin'
    });

    if (!membership) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const organization = await Organization.findByIdAndUpdate(
      id,
      { name, description, updated_at: new Date() },
      { new: true, runValidators: true }
    );

    if (!organization) {
      return res.status(404).json({ message: 'Organization not found' });
    }

    res.json({ organization });
  } catch (error) {
    console.error('Update organization error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Delete organization
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    // Check if user is admin
    const membership = await OrganizationMember.findOne({
      organization_id: id,
      user_id: req.user.id,
      role: 'admin'
    });

    if (!membership) {
      return res.status(403).json({ message: 'Access denied' });
    }

    await Organization.findByIdAndDelete(id);
    await OrganizationMember.deleteMany({ organization_id: id });

    res.json({ message: 'Organization deleted successfully' });
  } catch (error) {
    console.error('Delete organization error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

module.exports = router;