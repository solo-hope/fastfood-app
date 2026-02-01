const mongoose = require('mongoose');

const favoriteSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  name: String,
  price: Number,
  emoji: String,
  type: String,
  customData: Object,
  addedDate: {
    type: Date,
    default: Date.now
  }
});

// Compound index to prevent duplicates
favoriteSchema.index({ userId: 1, name: 1 }, { unique: true });

module.exports = mongoose.model('Favorite', favoriteSchema);