const mongoose = require('mongoose');

const ProductSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    description: { type: String },
    brand: { type: String },
    category: { type: String },
    price: { type: Number, required: true },
    stock: { type: Number, default: 0 },
    barcode: { type: String },
    imageUrl: { type: String },
    // Simple text description of available colour variants (e.g. "Red, Blue, Green")
    colorVariants: { type: String },
    carbonFootprint: { type: Number, required: true },
    waterUsage: { type: Number, required: true },
    plasticImpact: { type: Number, required: true },
    ecoScore: { type: Number, default: 0 },
    discountPercentage: { type: Number, default: 0 },
    finalPrice: { type: Number, default: 0 },
    greenTag: { type: Boolean, default: false },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Product', ProductSchema);

