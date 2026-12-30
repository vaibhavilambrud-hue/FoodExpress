
const express = require("express");
const router = express.Router();

const {
  createOrder,
  getOrderById,
  updateOrderStatus,
} = require("../controllers/orderController");

const { protect } = require("../middleware/authMiddleware");

// All order routes require login
router.post("/", protect, createOrder);

router.get("/:orderId", protect, getOrderById);

router.patch("/:orderId/status", protect, updateOrderStatus);

module.exports = router;
