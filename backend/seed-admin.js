const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./src/models/User');
require('dotenv').config();

(async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    const email = 'admin@budget.com';
    const password = 'Admin@123';

    let user = await User.findOne({ email });
    if (user) {
      const passwordMatches = await bcrypt.compare(password, user.password);
      console.log('existing user password matches:', passwordMatches);
      if (!passwordMatches) {
        user.password = await bcrypt.hash(password, 10);
        await user.save();
        console.log('password updated for existing user');
      }
    } else {
      const hashed = await bcrypt.hash(password, 10);
      user = await User.create({ name: 'Budget Admin', email, password: hashed, role: 'admin' });
      console.log('created user:', user.email);
    }

    console.log('final user:', { name: user.name, email: user.email, role: user.role });
  } catch (error) {
    console.error('seed error:', error.message);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
  }
})();
