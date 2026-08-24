const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../../backend/src/models/User');

const seedDefaultUser = async () => {
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/budget-system';

  try {
    await mongoose.connect(uri);

    const email = 'admin@budget.com';
    const name = 'Budget Admin';
    const password = 'Admin@123';

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      console.log(`Default user already exists: ${email}`);
      return;
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role: 'admin'
    });

    console.log('Default user created successfully');
    console.log('Email:', user.email);
    console.log('Password:', password);
  } catch (error) {
    console.error('Error creating default user:', error.message);
  } finally {
    await mongoose.disconnect();
  }
};

seedDefaultUser();
