const mongoose = require('mongoose');

const OrderProductSchema = new mongoose.Schema({
  productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  quantity: { type: Number, required: true },
  price: { type: Number, required: true },
  ecoScore: { type: Number, required: true }
});

const OrderSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    products: [OrderProductSchema],
    totalAmount: { type: Number, required: true },
    totalEcoPoints: { type: Number, default: 0 },
    carbonSaved: { type: Number, default: 0 },
    // Basic shipping/contact details
    address: { type: String, required: true },
    location: { type: String, required: true },
    mobileNumber: { type: String, required: true },
    status: {
      type: String,
      enum: ['Pending', 'Accepted', 'Dispatched', 'Delivered'],
      default: 'Pending'
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Order', OrderSchema);

