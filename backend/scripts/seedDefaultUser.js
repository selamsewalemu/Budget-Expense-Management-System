const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../src/models/User');

const seedDefaultUser = async () => {
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/budget-system';

  try {
    await mongoose.connect(uri);

    const email = 'admin@budget.com';
    const password = 'Admin@123';
    const name = 'Budget Admin';

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      const passwordValid = await bcrypt.compare(password, existingUser.password);
      console.log(`Admin user already exists: ${email}`);
      console.log(`Password valid: ${passwordValid}`);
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
    console.log('Name:', user.name);
    console.log('Email:', user.email);
    console.log('Password:', password);
  } catch (error) {
    console.error('Default user seed failed:', error.message);
  } finally {
    await mongoose.disconnect();
  }
};

seedDefaultUser();
