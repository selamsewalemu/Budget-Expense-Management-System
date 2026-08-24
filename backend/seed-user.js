require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./src/models/User');

(async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    const email = 'user1@budget.com';
    const password = 'User@123';

    const existing = await User.findOne({ email });
    if (existing) {
      console.log('user already exists:', email);
      console.log('role:', existing.role);
      return;
    }

    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({
      name: 'Budget User',
      email,
      password: hashed,
      role: 'user'
    });

    console.log('created new user');
    console.log('email:', user.email);
    console.log('password:', password);
    console.log('role:', user.role);
  } catch (error) {
    console.error('ERR:', error.message);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
  }
})();
