
const express = require("express");
const router = express.Router();

const {
  getRestaurants,
  addRestaurant,
  updateRestaurant,
  deleteRestaurant,
} = require("../controllers/restaurantController");

const { protect } = require("../middleware/authMiddleware");

// GET - All Restaurants (Public)
router.get("/", getRestaurants);

// POST - Add Restaurant (Admin Only)
router.post("/", protect, (req, res, next) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({
      success: false,
      message: "Admin access required.",
    });
  }

  next();
}, addRestaurant);

// PUT - Update Restaurant (Admin Only)
router.put("/:id", protect, (req, res, next) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({
      success: false,
      message: "Admin access required.",
    });
  }

  next();
}, updateRestaurant);

// DELETE - Delete Restaurant (Admin Only)
router.delete("/:id", protect, (req, res, next) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({
      success: false,
      message: "Admin access required.",
    });
  }

  next();
}, deleteRestaurant);

module.exports = router;
