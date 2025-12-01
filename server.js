const express = require('express');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

// Load environment variables from ./config/.env
dotenv.config({ path: path.join(__dirname, 'config', '.env') });

const app = express();

// Middleware to parse JSON request bodies
app.use(express.json());

// Import User model
const User = require('./models/User');

// Connect to MongoDB (local or Atlas via MONGO_URI)
const mongoUri = process.env.MONGO_URI;

mongoose
  .connect(mongoUri, {
    // Options are optional in newer Mongoose versions, kept here for clarity
  })
  .then(() => {
    console.log('Connected to MongoDB');
  })
  .catch((err) => {
    console.error('Error connecting to MongoDB:', err.message);
  });

// Routes

// GET: RETURN ALL USERS
app.get('/users', async (req, res) => {
  try {
    const users = await User.find(); // mongoose method to get all users
    res.status(200).json(users);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching users', error: error.message });
  }
});

// POST: ADD A NEW USER TO THE DATABASE
app.post('/users', async (req, res) => {
  try {
    const userData = req.body;
    const newUser = await User.create(userData); // mongoose method to create new user
    res.status(201).json(newUser);
  } catch (error) {
    res.status(400).json({ message: 'Error creating user', error: error.message });
  }
});

// PUT: EDIT A USER BY ID
app.put('/users/:id', async (req, res) => {
  const { id } = req.params;
  const updates = req.body;

  try {
    const updatedUser = await User.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    }); // mongoose method to update user by id

    if (!updatedUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.status(200).json(updatedUser);
  } catch (error) {
    res.status(400).json({ message: 'Error updating user', error: error.message });
  }
});

// DELETE: REMOVE A USER BY ID
app.delete('/users/:id', async (req, res) => {
  const { id } = req.params;

  try {
    const deletedUser = await User.findByIdAndDelete(id); // mongoose method to delete user by id

    if (!deletedUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.status(200).json({ message: 'User deleted successfully' });
  } catch (error) {
    res.status(400).json({ message: 'Error deleting user', error: error.message });
  }
});

// Start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

