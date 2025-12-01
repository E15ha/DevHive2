const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const UserModel = require('../Models/User.js'); // relative path
require('dotenv').config({ path: __dirname + '/../.env' });


const createAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONG_CONN);

    const exists = await UserModel.findOne({ email: 'admin@devhive.com' });
    if (exists) {
      console.log('⚠️ Admin already exists.');
      return process.exit();
    }

    const hashedPassword = await bcrypt.hash('admin1234', 10);

    const admin = new UserModel({
      name: 'Admin User',
      email: 'admin@devhive.com',
      password: hashedPassword,
      role: 'admin'
    });

    await admin.save();
    console.log('Admin user created.');
    process.exit();
  } catch (err) {
    console.error('Error creating admin:', err);
    process.exit(1);
  }
};

createAdmin();
