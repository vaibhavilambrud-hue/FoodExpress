
const Order = require("../models/Order");

// @desc    Create a new order
// @route   POST /api/orders
const createOrder = async (req, res) => {
  try {
    const {
      customer,
      items,
      subtotal,
      deliveryFee,
      tax,
      total,
      paymentMethod,
    } = req.body;

    if (
      !customer ||
      !customer.name ||
      !customer.phone ||
      !customer.address ||
      !customer.city ||
      !customer.pincode
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide complete customer details.",
      });
    }

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Your cart is empty.",
      });
    }

    if (!["COD", "UPI"].includes(paymentMethod)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment method.",
      });
    }

    const orderId = "FE" + Date.now().toString().slice(-8);

    const order = await Order.create({
      orderId,
      user: req.user.id,
      customer,
      items: items.map((item) => ({
        itemId: String(item.id),
        name: item.name,
        image: item.image || "",
        category: item.category || "",
        price: item.price,
        quantity: item.quantity,
      })),
      subtotal,
      deliveryFee,
      tax,
      total,
      paymentMethod,
    });

    res.status(201).json({
      success: true,
      message: "Order placed successfully!",
      order,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get order by Order ID
// @route   GET /api/orders/:orderId
const getOrderById = async (req, res) => {
  try {
    let query = {
      orderId: req.params.orderId,
    };

    if (req.user.role !== "admin") {
      query.user = req.user.id;
    }

    const order = await Order.findOne(query);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    res.status(200).json({
      success: true,
      order,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Update order status
// @route   PATCH /api/orders/:orderId/status
const updateOrderStatus = async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Access denied. Admin only.",
      });
    }

    const { status } = req.body;

    const allowedStatuses = [
      "Order Placed",
      "Order Confirmed",
      "Preparing Food",
      "Out for Delivery",
      "Delivered",
      "Cancelled",
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order status.",
      });
    }

    const order = await Order.findOneAndUpdate(
      {orderId: req.params.orderId },
      { $set: {status } },
      {
        new: true,
        runValidators: true,
    }
  );

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Order status updated successfully!",
      order,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get all orders (Admin only)
// @route   GET /api/admin/orders
const getAllOrders = async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Access denied. Admin only.",
      });
    }

    const orders = await Order.find()
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: orders.length,
      orders,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  createOrder,
  getOrderById,
  updateOrderStatus,
  getAllOrders,
};
