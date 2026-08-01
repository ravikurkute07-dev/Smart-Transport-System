const mongoose = require("mongoose");

const transportRequestSchema = new mongoose.Schema({
  farmerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  brokerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  vehicleId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  goodsType: { type: String, required: true },
  weight: { type: Number, required: true }, // in kg
  origin: { type: String, required: true },
  destination: { type: String, required: true },
  status: { type: String, enum: ['Pending', 'Assigned', 'In Transit', 'Completed'], default: 'Pending' },
  currentLocation: { type: String }, // Real-time location (lat, lng)
  price: { type: Number },
  paid: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model("TransportRequest", transportRequestSchema);
