const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/fastfood', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✅ MongoDB Connected');
    
    // Create default admin user if none exists
    await createDefaultUsers();
  } catch (error) {
    console.error('❌ MongoDB connection error:', error);
    process.exit(1);
  }
};

const createDefaultUsers = async () => {
  const User = require('./models/User');
  
  // Check if admin exists
  const adminExists = await User.findOne({ email: 'admin@fastfood.com' });
  if (!adminExists) {
    await User.create({
      name: 'Admin User',
      email: 'admin@fastfood.com',
      password: 'admin123',
      phone: '+1234567890',
      role: 'admin'
    });
    console.log('✅ Default admin created: admin@fastfood.com / admin123');
  }
  
  // Check if staff exists
  const staffExists = await User.findOne({ email: 'staff@fastfood.com' });
  if (!staffExists) {
    await User.create({
      name: 'Staff Member',
      email: 'staff@fastfood.com',
      password: 'staff123',
      phone: '+1234567891',
      role: 'staff'
    });
    console.log('✅ Default staff created: staff@fastfood.com / staff123');
  }
};

module.exports = connectDB;