const mongoose = require('mongoose');

const itemSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true
    },
    description: {
      type: String,
      required: true,
      trim: true
    },
    category: {
      type: String,
      required: true,
      enum: ['Electronics', 'Documents/ID', 'Keys', 'Clothing', 'Accessories', 'Other']
    },
    location: {
      type: String,
      required: true,
      trim: true
    },
    date: {
      type: Date,
      required: true,
      default: Date.now
    },
    type: {
      type: String,
      required: true,
      enum: ['Lost', 'Found']
    },
    contactInfo: {
      type: String,
      required: true,
      trim: true
    },
    status: {
      type: String,
      enum: ['Open', 'Returned'],
      default: 'Open'
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Item', itemSchema);