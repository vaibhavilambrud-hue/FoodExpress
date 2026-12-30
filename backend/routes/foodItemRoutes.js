
const express = require("express");
const router = express.Router();

const {
  getFoodItems,
  getFoodCategories,
  addFoodItem,
  updateFoodItem,
  deleteFoodItem,
} = require("../controllers/foodItemController");

const { protect } = require("../middleware/authMiddleware");

// GET - Dynamic Food Categories (Public)
router.get("/categories", getFoodCategories);

// GET - Restaurant Food Items (Public)
router.get("/restaurant/:restaurantId", getFoodItems);

// POST - Add Food Item (Admin Only)
router.post("/", protect, (req, res, next) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({
      success: false,
      message: "Admin access required.",
    });
  }

  next();
}, addFoodItem);

// PUT - Update Food Item (Admin Only)
router.put("/:id", protect, (req, res, next) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({
      success: false,
      message: "Admin access required.",
    });
  }

  next();
}, updateFoodItem);

// DELETE - Delete Food Item (Admin Only)
router.delete("/:id", protect, (req, res, next) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({
      success: false,
      message: "Admin access required.",
    });
  }

  next();
}, deleteFoodItem);

module.exports = router;
