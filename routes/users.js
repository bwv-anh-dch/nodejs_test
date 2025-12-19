import express from 'express';
import { ObjectId } from 'mongodb';
import { User } from '../models/User.js';

const router = express.Router();

// GET /api/users - Get all users
router.get('/', async (req, res) => {
  try {
    const users = await User.findAll();
    res.json({ success: true, count: users.length, data: users });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET /api/users/search?name=john - Search by name
router.get('/search', async (req, res) => {
  try {
    const { name, city, minAge, maxAge } = req.query;
    let filter = {};

    if (name) {
      filter.name = { $regex: name, $options: 'i' };
    }
    if (city) {
      filter.city = city;
    }
    if (minAge || maxAge) {
      filter.age = {};
      if (minAge) filter.age.$gte = parseInt(minAge);
      if (maxAge) filter.age.$lte = parseInt(maxAge);
    }

    const users = await User.find(filter);
    res.json({ success: true, count: users.length, data: users });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET /api/users/sort?sortBy=age&order=asc - Sort users
router.get('/sort', async (req, res) => {
  try {
    const { sortBy = 'age', order = 'asc', limit } = req.query;
    const sortOrder = order === 'desc' ? -1 : 1;
    const sortObj = { [sortBy]: sortOrder };
    const limitNum = limit ? parseInt(limit) : 0;

    const users = await User.findAndSort({}, sortObj, limitNum);
    res.json({ success: true, count: users.length, data: users });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET /api/users/filter - Filter with multiple conditions
router.get('/filter', async (req, res) => {
  try {
    const { city, minAge, maxAge, sortBy = 'age', order = 'asc' } = req.query;
    
    let filter = {};
    if (city) filter.city = city;
    if (minAge || maxAge) {
      filter.age = {};
      if (minAge) filter.age.$gte = parseInt(minAge);
      if (maxAge) filter.age.$lte = parseInt(maxAge);
    }

    const sortOrder = order === 'desc' ? -1 : 1;
    const sortObj = { [sortBy]: sortOrder };

    const users = await User.findAndSort(filter, sortObj);
    res.json({ success: true, count: users.length, data: users });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET /api/users/:id - Get user by ID
router.get('/:id', async (req, res) => {
  try {
    const id = req.params.id;
    const user = await User.findById(id);
    
    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }
    
    res.json({ success: true, data: user });
  } catch (error) {
    res.status(400).json({ success: false, error: 'Invalid ID format' });
  }
});

// POST /api/users - Create new user
router.post('/', async (req, res) => {
  try {
    const { name, email, age, city } = req.body;
    
    if (!name || !email) {
      return res.status(400).json({ 
        success: false, 
        error: 'Name and email are required' 
      });
    }

    const user = new User({ name, email, age, city });
    const result = await user.save();
    
    res.status(201).json({ 
      success: true, 
      message: 'User created',
      data: { _id: result.insertedId, ...user }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// PUT /api/users/:id - Update user
router.put('/:id', async (req, res) => {
  try {
    const id = req.params.id;
    const result = await User.updateById(id, req.body);
    
    if (result.matchedCount === 0) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }
    
    res.json({ success: true, message: 'User updated', data: result });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

// DELETE /api/users/:id - Delete user
router.delete('/:id', async (req, res) => {
  try {
    const id = req.params.id;
    const result = await User.deleteById(id);
    
    if (result.deletedCount === 0) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }
    
    res.json({ success: true, message: 'User deleted' });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

export default router;

