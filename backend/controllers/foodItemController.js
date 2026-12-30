
const FoodItem = require("../models/FoodItem");
const Restaurant = require("../models/Restaurant");

// GET - Food Items of a Restaurant
const getFoodItems = async (req, res) => {
  try {
    const { restaurantId } = req.params;

    const restaurant = await Restaurant.findById(restaurantId);

    if (!restaurant) {
      return res.status(404).json({
        success: false,
        message: "Restaurant not found.",
      });
    }

    const foodItems = await FoodItem.find({
      restaurant: restaurantId,
      isAvailable: true,
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: foodItems.length,
      foodItems,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET - Dynamic Food Categories
const getFoodCategories = async (req, res) => {
  try {
    const categories = await FoodItem.aggregate([
      {
        $match: {
          isAvailable: true,
        },
      },
      {
        $group: {
          _id: {
            $trim: {
              input: "$category",
            },
          },
          count: {
            $sum: 1,
          },
        },
      },
      {
        $sort: {
          _id: 1,
        },
      },
      {
        $project: {
          _id: 0,
          name: "$_id",
          count: 1,
        },
      },
    ]);

    res.status(200).json({
      success: true,
      count: categories.length,
      categories,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// POST - Add Food Item (Admin Only)
const addFoodItem = async (req, res) => {
  try {
    const {
      restaurant,
      name,
      category,
      description,
      price,
      image,
      foodType,
    } = req.body;

    if (
      !restaurant ||
      !name ||
      !category ||
      !description ||
      price === undefined ||
      !image
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required food item details.",
      });
    }

    const restaurantExists = await Restaurant.findById(restaurant);

    if (!restaurantExists) {
      return res.status(404).json({
        success: false,
        message: "Restaurant not found.",
      });
    }

    const foodItem = await FoodItem.create({
      restaurant,
      name,
      category,
      description,
      price,
      image,
      foodType,
    });

    res.status(201).json({
      success: true,
      message: "Food item added successfully.",
      foodItem,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// PUT - Update Food Item (Admin Only)
const updateFoodItem = async (req, res) => {
  try {
    const foodItem = await FoodItem.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!foodItem) {
      return res.status(404).json({
        success: false,
        message: "Food item not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Food item updated successfully.",
      foodItem,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// DELETE - Food Item (Admin Only)
const deleteFoodItem = async (req, res) => {
  try {
    const foodItem = await FoodItem.findByIdAndDelete(req.params.id);

    if (!foodItem) {
      return res.status(404).json({
        success: false,
        message: "Food item not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Food item deleted successfully.",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  getFoodItems,
  getFoodCategories,
  addFoodItem,
  updateFoodItem,
  deleteFoodItem,
};
