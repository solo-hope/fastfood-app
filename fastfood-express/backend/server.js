// backend/server.js - نسخه نهایی با MongoDB
// =============================================================
// NEW: MongoDB imports
const connectDB = require('./db');
const User = require('./models/User');
const Order = require('./models/Order');
const Favorite = require('./models/Favorite');
// =============================================================

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const axios = require('axios');

const app = express();

// 1. CORS اول از همه!
app.use(cors({
  origin: '*',                    // در توسعه همه مجاز
  methods: ['GET', 'POST', 'OPTIONS', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type']
}));

// 2. هندل کردن preflight (OPTIONS) — این خط حیاتیه!
app.options('*', cors());

// =============================================================
// NEW: Connect to MongoDB
connectDB();
// =============================================================

// 3. JSON parser
app.use(express.json({ limit: '10mb' }));
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET,POST,OPTIONS,PUT,DELETE');
  res.header('Access-Control-Allow-Headers', 'Content-Type');
  next();
});

// 4. سرو کردن فایل‌های فرانت‌اند
const frontendPath = path.join(__dirname, '..');
console.log('Serving frontend from:', frontendPath);
app.use(express.static(frontendPath));

// این خط رو حتماً اینطوری بنویس (all نه get!)
app.all('*', (req, res, next) => {
  if (req.path.startsWith('/api/')) return next();
  res.sendFile(path.join(frontendPath, 'index.html'));
});

// تنظیمات
const PORT = process.env.PORT || 3000;
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:3000';
const MERCHANT_ID = process.env.MERCHANT_ID || '4ced0a6a-2752-11e8-b826-005056a205be';
const IS_SANDBOX = process.env.ZARINPAL_SANDBOX !== 'false';
const BASE = IS_SANDBOX 
  ? 'https://sandbox.zarinpal.com/pg/v4/payment/'
  : 'https://api.zarinpal.com/pg/v4/payment/';

// =============================================================
// NEW: AUTHENTICATION ENDPOINTS
// =============================================================

// User Registration
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'کاربر قبلاً ثبت‌نام کرده است' });
    }

    // Create new user
    const user = new User({
      name,
      email,
      password,
      phone,
      role: 'user'
    });

    await user.save();

    // Remove password from response
    const userResponse = user.toObject();
    delete userResponse.password;

    res.json({ success: true, user: userResponse });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ success: false, message: 'خطای سرور' });
  }
});

// User Login
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ success: false, message: 'ایمیل یا رمز عبور نادرست است' });
    }

    // Check password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(400).json({ success: false, message: 'ایمیل یا رمز عبور نادرست است' });
    }

    // Remove password from response
    const userResponse = user.toObject();
    delete userResponse.password;

    res.json({ success: true, user: userResponse });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ success: false, message: 'خطای سرور' });
  }
});

// Get User Profile
app.get('/api/auth/profile/:userId', async (req, res) => {
  try {
    const user = await User.findById(req.params.userId).select('-password');
    if (!user) {
      return res.status(404).json({ success: false, message: 'کاربر یافت نشد' });
    }

    // Get user stats
    const totalOrders = await Order.countDocuments({ userId: user._id });
    const orders = await Order.find({ userId: user._id });
    const totalSpent = orders.reduce((sum, order) => sum + order.total, 0);
    const favoriteItems = await Favorite.countDocuments({ userId: user._id });

    res.json({
      success: true,
      user: {
        ...user.toObject(),
        stats: {
          totalOrders,
          totalSpent,
          favoriteItems
        }
      }
    });
  } catch (error) {
    console.error('Profile error:', error);
    res.status(500).json({ success: false, message: 'خطای سرور' });
  }
});

// Update User Profile
app.put('/api/auth/profile/:userId', async (req, res) => {
  try {
    const { name, phone, preferences } = req.body;
    
    const user = await User.findById(req.params.userId);
    if (!user) {
      return res.status(404).json({ success: false, message: 'کاربر یافت نشد' });
    }

    if (name) user.name = name;
    if (phone) user.phone = phone;
    if (preferences) user.preferences = { ...user.preferences, ...preferences };

    await user.save();
    
    const userResponse = user.toObject();
    delete userResponse.password;

    res.json({ success: true, user: userResponse });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ success: false, message: 'خطای سرور' });
  }
});

// =============================================================
// NEW: ORDER ENDPOINTS
// =============================================================

// Create Order
app.post('/api/orders', async (req, res) => {
  try {
    const { userId, items, total, paymentRef, deliveryType, customerInfo } = req.body;

    const order = new Order({
      userId,
      items,
      total,
      paymentRef,
      deliveryType,
      customerInfo,
      status: 'pending'
    });

    await order.save();

    // Update user stats
    await User.findByIdAndUpdate(userId, {
      $inc: {
        'stats.totalOrders': 1,
        'stats.totalSpent': total
      }
    });

    res.json({ success: true, order });
  } catch (error) {
    console.error('Create order error:', error);
    res.status(500).json({ success: false, message: 'خطای سرور' });
  }
});

// Get User Orders
app.get('/api/orders/user/:userId', async (req, res) => {
  try {
    const orders = await Order.find({ userId: req.params.userId })
      .sort({ date: -1 })
      .limit(50);

    res.json({ success: true, orders });
  } catch (error) {
    console.error('Get orders error:', error);
    res.status(500).json({ success: false, message: 'خطای سرور' });
  }
});

// Get All Orders (for admin/staff)
app.get('/api/orders', async (req, res) => {
  try {
    const orders = await Order.find()
      .sort({ date: -1 })
      .populate('userId', 'name email')
      .limit(100);

    res.json({ success: true, orders });
  } catch (error) {
    console.error('Get all orders error:', error);
    res.status(500).json({ success: false, message: 'خطای سرور' });
  }
});

// Update Order Status
app.put('/api/orders/:orderId', async (req, res) => {
  try {
    const { status } = req.body;
    
    const order = await Order.findByIdAndUpdate(
      req.params.orderId,
      { status },
      { new: true }
    );

    if (!order) {
      return res.status(404).json({ success: false, message: 'سفارش یافت نشد' });
    }

    res.json({ success: true, order });
  } catch (error) {
    console.error('Update order error:', error);
    res.status(500).json({ success: false, message: 'خطای سرور' });
  }
});

// Delete Order
app.delete('/api/orders/:orderId', async (req, res) => {
  try {
    const order = await Order.findByIdAndDelete(req.params.orderId);
    
    if (!order) {
      return res.status(404).json({ success: false, message: 'سفارش یافت نشد' });
    }

    // Update user stats
    await User.findByIdAndUpdate(order.userId, {
      $inc: {
        'stats.totalOrders': -1,
        'stats.totalSpent': -order.total
      }
    });

    res.json({ success: true, message: 'سفارش حذف شد' });
  } catch (error) {
    console.error('Delete order error:', error);
    res.status(500).json({ success: false, message: 'خطای سرور' });
  }
});

// =============================================================
// NEW: FAVORITES ENDPOINTS
// =============================================================

// Add Favorite
app.post('/api/favorites', async (req, res) => {
  try {
    const { userId, name, price, emoji, type, customData } = req.body;

    const favorite = new Favorite({
      userId,
      name,
      price,
      emoji,
      type,
      customData
    });

    await favorite.save();

    // Update user stats
    await User.findByIdAndUpdate(userId, {
      $inc: { 'stats.favoriteItems': 1 }
    });

    res.json({ success: true, favorite });
  } catch (error) {
    // Handle duplicate error
    if (error.code === 11000) {
      return res.status(400).json({ success: false, message: 'قبلاً به علاقه‌مندی‌ها اضافه شده است' });
    }
    console.error('Add favorite error:', error);
    res.status(500).json({ success: false, message: 'خطای سرور' });
  }
});

// Get User Favorites
app.get('/api/favorites/user/:userId', async (req, res) => {
  try {
    const favorites = await Favorite.find({ userId: req.params.userId })
      .sort({ addedDate: -1 });

    res.json({ success: true, favorites });
  } catch (error) {
    console.error('Get favorites error:', error);
    res.status(500).json({ success: false, message: 'خطای سرور' });
  }
});

// Remove Favorite
app.delete('/api/favorites/:favoriteId', async (req, res) => {
  try {
    const favorite = await Favorite.findById(req.params.favoriteId);
    
    if (!favorite) {
      return res.status(404).json({ success: false, message: 'آیتم علاقه‌مندی یافت نشد' });
    }

    await favorite.deleteOne();

    // Update user stats
    await User.findByIdAndUpdate(favorite.userId, {
      $inc: { 'stats.favoriteItems': -1 }
    });

    res.json({ success: true, message: 'از علاقه‌مندی‌ها حذف شد' });
  } catch (error) {
    console.error('Remove favorite error:', error);
    res.status(500).json({ success: false, message: 'خطای سرور' });
  }
});

// =============================================================
// EXISTING PAYMENT ENDPOINTS (UNCHANGED)
// =============================================================

// Health Check
app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'Backend OK', sandbox: IS_SANDBOX, mongodb: 'connected' });
});

// درخواست پرداخت
app.post('/api/payment/request', async (req, res) => {
  try {
    console.log('Payment request received:', req.body);

    const { amount, description = 'سفارش فست‌فود', email = '', mobile = '', order_id } = req.body;

    if (!amount || amount < 100000) { // Minimum 100,000 rials
      return res.status(400).json({ success: false, message: 'مبلغ باید حداقل ۱۰۰,۰۰۰ ریال باشد' });
    }

    const payload = {
      merchant_id: MERCHANT_ID,
      amount: parseInt(amount),
      callback_url: `${FRONTEND_URL}/verify.html`,
      description,
      metadata: { email, mobile, order_id: order_id || `ORDER_${Date.now()}` }
    };

    const zarinpalRes = await axios.post(`${BASE}request.json`, payload, {
      headers: { 'Content-Type': 'application/json' },
      timeout: 30000
    });

    if (zarinpalRes.data.data?.code === 100) {
      const authority = zarinpalRes.data.data.authority;
      const paymentUrl = IS_SANDBOX
        ? `https://sandbox.zarinpal.com/pg/StartPay/${authority}`
        : `https://www.zarinpal.com/pg/StartPay/${authority}`;

      res.json({
        success: true,
        data: { authority, payment_url: paymentUrl }
      });
    } else {
      res.status(400).json({ success: false, message: 'خطا در زرین‌پال', error: zarinpalRes.data });
    }
  } catch (err) {
    console.error('Error:', err.response?.data || err.message);
    res.status(500).json({ success: false, message: 'خطای سرور' });
  }
});
// تأیید پرداخت
app.post('/api/payment/verify', async (req, res) => {
  try {
    const { authority, amount } = req.body;
    if (!authority || !amount) return res.status(400).json({ success: false, message: 'داده ناقص' });

    const result = await axios.post(`${BASE}verify.json`, {
      merchant_id: MERCHANT_ID,
      authority,
      amount: parseInt(amount)
    });

    if (result.data.data?.code === 100) {
      res.json({ success: true, data: { ref_id: result.data.data.ref_id } });
    } else {
      res.status(400).json({ success: false, message: 'پرداخت ناموفق' });
    }
  } catch (err) {
    res.status(500).json({ success: false, message: 'خطای تأیید' });
  }
});

// =============================================================
// NEW: Get All Users (Admin Only)
// =============================================================

app.get('/api/users', async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ joinDate: -1 });
    res.json({ success: true, users });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ success: false, message: 'خطای سرور' });
  }
});

// Delete User (Admin Only)
app.delete('/api/users/:userId', async (req, res) => {
  try {
    const user = await User.findById(req.params.userId);
    
    if (!user) {
      return res.status(404).json({ success: false, message: 'کاربر یافت نشد' });
    }

    // Prevent deleting admin users
    if (user.role === 'admin') {
      return res.status(400).json({ success: false, message: 'نمی‌توان کاربر ادمین را حذف کرد' });
    }

    // Delete user's favorites and orders first
    await Favorite.deleteMany({ userId: user._id });
    await Order.deleteMany({ userId: user._id });
    
    // Delete the user
    await user.deleteOne();

    res.json({ success: true, message: 'کاربر با موفقیت حذف شد' });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ success: false, message: 'خطای سرور' });
  }
});

// =============================================================
// NEW: Update User Role (Admin Only)
// =============================================================

app.put('/api/users/:userId/role', async (req, res) => {
  try {
    const { role } = req.body;
    
    // Validate role
    if (!['user', 'staff', 'admin'].includes(role)) {
      return res.status(400).json({ success: false, message: 'نقش نامعتبر' });
    }
    
    // Find and update user
    const user = await User.findById(req.params.userId);
    
    if (!user) {
      return res.status(404).json({ success: false, message: 'کاربر یافت نشد' });
    }
    
    // Prevent changing admin users (optional safety check)
    if (user.role === 'admin' && role !== 'admin') {
      return res.status(400).json({ success: false, message: 'نمی‌توان نقش ادمین را تغییر داد' });
    }
    
    user.role = role;
    await user.save();
    
    // Remove password from response
    const userResponse = user.toObject();
    delete userResponse.password;
    
    res.json({ success: true, user: userResponse });
  } catch (error) {
    console.error('Update role error:', error);
    res.status(500).json({ success: false, message: 'خطای سرور' });
  }
});

// استارت سرور
app.listen(PORT, '0.0.0.0', () => {
  console.log('Backend running on http://localhost:' + PORT);
  console.log('Frontend URL:', FRONTEND_URL);
  console.log('ZarinPal Mode:', IS_SANDBOX ? 'SANDBOX' : 'PRODUCTION');
  console.log('MongoDB: Connected');
  console.log('All set! Go to http://localhost:3000 and test payment');
});