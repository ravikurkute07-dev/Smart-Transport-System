const express = require("express");
const TransportRequest = require("../models/TransportRequest");
const User = require("../models/User");

const router = express.Router();

// Get vehicles for broker assignment
router.get("/vehicles", async (req, res) => {
  try {
    const vehicles = await User.find({ role: "Vehicle" }).select("-password");
    res.json(vehicles);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Create Request (Farmer)
router.post("/", async (req, res) => {
  try {
    const newReq = await TransportRequest.create(req.body);
    res.status(201).json(newReq);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get Requests based on User Role
router.get("/", async (req, res) => {
  const { userId, role } = req.query;
  try {
    let query = {};
    if (role === "Farmer") {
      query.farmerId = userId;
    } else if (role === "Broker") {
      // Brokers see all requests for now, or just unassigned + their assigned
      // Simplified: broker sees all.
    } else if (role === "Vehicle") {
      query.vehicleId = userId;
    }

    const requests = await TransportRequest.find(query)
      .populate("farmerId", "name email")
      .populate("vehicleId", "name email");
    res.json(requests);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get Single Request
router.get("/:id", async (req, res) => {
  try {
    const request = await TransportRequest.findById(req.params.id)
      .populate("farmerId", "name email")
      .populate("vehicleId", "name email");
    res.json(request);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Assign vehicle & price (Broker)
router.put("/:id/assign", async (req, res) => {
  const { vehicleId, price, brokerId } = req.body;
  try {
    const updated = await TransportRequest.findByIdAndUpdate(
      req.params.id,
      { vehicleId, price, brokerId, status: "Assigned" },
      { new: true }
    );
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update Status (Vehicle)
router.put("/:id/status", async (req, res) => {
  const { status, currentLocation } = req.body;
  try {
    const updateData = { status };
    if (currentLocation) updateData.currentLocation = currentLocation;
    
    const updated = await TransportRequest.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true }
    );
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update Location (Vehicle - Real-time)
router.put("/:id/location", async (req, res) => {
  const { currentLocation } = req.body;
  try {
    const updated = await TransportRequest.findByIdAndUpdate(
      req.params.id,
      { currentLocation },
      { new: true }
    );
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update Payment (Farmer)
router.put("/:id/payment", async (req, res) => {
  const { paid } = req.body;
  try {
    const updated = await TransportRequest.findByIdAndUpdate(
      req.params.id,
      { paid },
      { new: true }
    );
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
