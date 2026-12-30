
const express = require("express");
const router = express.Router();

const { getAllOrders } = require("../controllers/orderController");
const { protect } = require("../middleware/authMiddleware");

// Admin - Get all orders
router.get("/orders", protect, getAllOrders);

module.exports = router;
