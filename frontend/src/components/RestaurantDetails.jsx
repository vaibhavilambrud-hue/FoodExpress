
import { useEffect, useState } from "react";
import "./RestaurantDetails.css";

const API_URL = "http://localhost:5000/api";

function RestaurantDetails({
  restaurant,
  onBack,
  onAddToCart,
  cartItems,
  onIncrease,
  onDecrease,
}) {
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const restaurantId = restaurant?._id || restaurant?.id;

    if (!restaurantId) {
      setMenuItems([]);
      setLoading(false);
      setError("Restaurant ID not found.");
      return;
    }

    const fetchMenuItems = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `${API_URL}/food-items/restaurant/${restaurantId}`
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load menu.");
        }

        // MongoDB _id ला id मध्ये convert करत आहोत
        const formattedItems = (data.foodItems || []).map((item) => ({
          ...item,
          id: item._id,
        }));

        setMenuItems(formattedItems);
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchMenuItems();
  }, [restaurant?._id, restaurant?.id]);

  return (
    <main className="restaurant-details-page">

      {/* BACK BUTTON */}
      <button className="back-btn" onClick={onBack}>
        ← Back to Restaurants
      </button>

      {/* RESTAURANT BANNER */}
      <div className="details-banner">
        <img src={restaurant.image} alt={restaurant.name} />

        <div className="details-overlay">
          <span className="restaurant-label">
            FOODEXPRESS RESTAURANT
          </span>

          <h1>{restaurant.name}</h1>
          <p>{restaurant.cuisine}</p>

          <div className="details-meta">
            <span>⭐ {restaurant.rating} Rating</span>
            <span>🕒 {restaurant.time}</span>
            <span>{restaurant.price}</span>
          </div>
        </div>
      </div>

      {/* MENU HEADING */}
      <div className="menu-heading">
        <div>
          <span className="restaurant-label">OUR MENU</span>

          <h2>
            Explore Our <strong>Delicious Food</strong>
          </h2>

          <p>
            Specially selected dishes from {restaurant.name}.
          </p>
        </div>
      </div>

      {/* LOADING */}
      {loading && (
        <div className="menu-message">
          <h3>Loading Delicious Food...</h3>
          <p>Please wait while we load the menu.</p>
        </div>
      )}

      {/* ERROR */}
      {!loading && error && (
        <div className="menu-message">
          <h3>Unable to Load Menu</h3>
          <p>{error}</p>
        </div>
      )}

      {/* EMPTY MENU */}
      {!loading && !error && menuItems.length === 0 && (
        <div className="menu-message">
          <h3>No Food Items Available</h3>
          <p>
            This restaurant has not added any food items yet.
            Please check again later.
          </p>
        </div>
      )}

      {/* FOOD ITEMS */}
      {!loading && !error && menuItems.length > 0 && (
        <div className="menu-grid">

          {menuItems.map((item) => {
            const quantity = cartItems?.[item.id]?.quantity || 0;

            return (
              <div className="menu-card" key={item.id}>

                <div className="menu-image">
                  <img src={item.image} alt={item.name} />

                  <span>{item.category}</span>
                </div>

                <div className="menu-info">

                  <small>
                    {item.foodType === "Non-Veg" ? "🔴 Non-Veg" : "🟢 Veg"}
                  </small>

                  <h3>{item.name}</h3>

                  <p>{item.description}</p>

                  <div className="menu-bottom">

                    <strong>₹{item.price}</strong>

                    {quantity === 0 ? (
                      <button onClick={() => onAddToCart(item)}>
                        + Add
                      </button>
                    ) : (
                      <div className="quantity-control">

                        <button onClick={() => onDecrease(item.id)}>
                          −
                        </button>

                        <span>{quantity}</span>

                        <button onClick={() => onIncrease(item.id)}>
                          +
                        </button>

                      </div>
                    )}

                  </div>

                </div>
              </div>
            );
          })}

        </div>
      )}

    </main>
  );
}

export default RestaurantDetails;
