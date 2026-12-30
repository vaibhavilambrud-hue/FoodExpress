
import { useEffect, useState } from "react";
import "./AdminDashboard.css";

const API_URL = "http://localhost:5000/api";

const emptyRestaurant = {
  name: "",
  cuisine: "",
  rating: "4.5",
  time: "",
  price: "",
  image: "",
  tag: "POPULAR",
};

const emptyFood = {
  name: "",
  category: "",
  description: "",
  price: "",
  image: "",
  foodType: "Veg",
};

function AdminDashboard() {
  const [orders, setOrders] = useState([]);
  const [restaurants, setRestaurants] = useState([]);

  const [loading, setLoading] = useState(true);
  const [restaurantLoading, setRestaurantLoading] = useState(false);
  const [error, setError] = useState("");

  const [updatingId, setUpdatingId] = useState("");

  // Restaurant states
  const [showRestaurantForm, setShowRestaurantForm] = useState(false);
  const [editingRestaurant, setEditingRestaurant] = useState(null);
  const [restaurantForm, setRestaurantForm] = useState(emptyRestaurant);
  const [savingRestaurant, setSavingRestaurant] = useState(false);

  // Food item states
  const [selectedRestaurant, setSelectedRestaurant] = useState("");
  const [foodItems, setFoodItems] = useState([]);
  const [foodLoading, setFoodLoading] = useState(false);

  const [showFoodForm, setShowFoodForm] = useState(false);
  const [editingFood, setEditingFood] = useState(null);
  const [foodForm, setFoodForm] = useState(emptyFood);
  const [savingFood, setSavingFood] = useState(false);

  const statuses = [
    "Order Placed",
    "Order Confirmed",
    "Preparing Food",
    "Out for Delivery",
    "Delivered",
    "Cancelled",
  ];

  // AUTH TOKEN
  const getToken = () => {
    return localStorage.getItem("foodexpressToken");
  };

  // FETCH ORDERS
  const fetchOrders = async () => {
    try {
      setError("");

      const response = await fetch(`${API_URL}/admin/orders`, {
        headers: {
          Authorization: `Bearer ${getToken()}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch orders");
      }

      setOrders(data.orders || []);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  // FETCH RESTAURANTS
  const fetchRestaurants = async () => {
    try {
      setRestaurantLoading(true);

      const response = await fetch(`${API_URL}/restaurants`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch restaurants");
      }

      const restaurantList = data.restaurants || [];
      setRestaurants(restaurantList);

      if (restaurantList.length > 0) {
        setSelectedRestaurant((previous) => {
          if (
            previous &&
            restaurantList.some((restaurant) => restaurant._id === previous)
          ) {
            return previous;
          }

          return restaurantList[0]._id;
        });
      } else {
        setSelectedRestaurant("");
        setFoodItems([]);
      }
    } catch (error) {
      alert(error.message);
    } finally {
      setRestaurantLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
    fetchRestaurants();
  }, []);

  // FETCH FOOD ITEMS
  const fetchFoodItems = async (restaurantId) => {
    if (!restaurantId) {
      setFoodItems([]);
      return;
    }

    try {
      setFoodLoading(true);

      const response = await fetch(
        `${API_URL}/food-items/restaurant/${restaurantId}`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch food items");
      }

      setFoodItems(data.foodItems || []);
    } catch (error) {
      alert(error.message);
    } finally {
      setFoodLoading(false);
    }
  };

  // LOAD FOOD ITEMS WHEN RESTAURANT CHANGES
  useEffect(() => {
    fetchFoodItems(selectedRestaurant);
  }, [selectedRestaurant]);

  // UPDATE ORDER STATUS
  const updateStatus = async (orderId, status) => {
    try {
      setUpdatingId(orderId);

      const response = await fetch(
        `${API_URL}/orders/${orderId}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${getToken()}`,
          },
          body: JSON.stringify({ status }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Status update failed");
      }

      setOrders((previousOrders) =>
        previousOrders.map((order) =>
          order.orderId === orderId
            ? { ...order, status: data.order.status }
            : order
        )
      );

      alert("Order status updated successfully!");
    } catch (error) {
      alert(error.message);
    } finally {
      setUpdatingId("");
    }
  };

  // OPEN ADD RESTAURANT FORM
  const openAddForm = () => {
    setEditingRestaurant(null);
    setRestaurantForm(emptyRestaurant);
    setShowRestaurantForm(true);
  };

  // OPEN EDIT RESTAURANT FORM
  const openEditForm = (restaurant) => {
    setEditingRestaurant(restaurant);

    setRestaurantForm({
      name: restaurant.name || "",
      cuisine: restaurant.cuisine || "",
      rating: String(restaurant.rating ?? 4.5),
      time: restaurant.time || "",
      price: restaurant.price || "",
      image: restaurant.image || "",
      tag: restaurant.tag || "POPULAR",
    });

    setShowRestaurantForm(true);
  };

  // RESTAURANT INPUT CHANGE
  const handleRestaurantChange = (e) => {
    const { name, value } = e.target;

    setRestaurantForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // ADD OR UPDATE RESTAURANT
  const handleRestaurantSubmit = async (e) => {
    e.preventDefault();

    try {
      setSavingRestaurant(true);

      const isEditing = Boolean(editingRestaurant);

      const url = isEditing
        ? `${API_URL}/restaurants/${editingRestaurant._id}`
        : `${API_URL}/restaurants`;

        console.log("Admin Token:", getToken());
        console.log("Admin User:", JSON.parse(localStorage.getItem("foodexpressUser")));
      const response = await fetch(url, {
        method: isEditing ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${getToken()}`,
        },
        body: JSON.stringify({
          ...restaurantForm,
          rating: Number(restaurantForm.rating),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Restaurant save failed");
      }

      alert(
        isEditing
          ? "Restaurant updated successfully!"
          : "Restaurant added successfully!"
      );

      setShowRestaurantForm(false);
      setEditingRestaurant(null);
      setRestaurantForm(emptyRestaurant);

      await fetchRestaurants();
    } catch (error) {
      alert(error.message);
    } finally {
      setSavingRestaurant(false);
    }
  };

  // DELETE RESTAURANT
  const deleteRestaurant = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this restaurant?"
    );

    if (!confirmDelete) return;

    try {
      const response = await fetch(`${API_URL}/restaurants/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${getToken()}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Delete failed");
      }

      alert("Restaurant deleted successfully!");

      await fetchRestaurants();
    } catch (error) {
      alert(error.message);
    }
  };

  // OPEN ADD FOOD FORM
  const openAddFoodForm = () => {
    setEditingFood(null);
    setFoodForm(emptyFood);
    setShowFoodForm(true);
  };

  // OPEN EDIT FOOD FORM
  const openEditFoodForm = (food) => {
    setEditingFood(food);

    setFoodForm({
      name: food.name || "",
      category: food.category || "",
      description: food.description || "",
      price: String(food.price ?? ""),
      image: food.image || "",
      foodType: food.foodType || "Veg",
    });

    setShowFoodForm(true);
  };

  // FOOD INPUT CHANGE
  const handleFoodChange = (e) => {
    const { name, value } = e.target;

    setFoodForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // ADD OR UPDATE FOOD ITEM
  const handleFoodSubmit = async (e) => {
    e.preventDefault();

    if (!selectedRestaurant) {
      alert("Please select a restaurant first.");
      return;
    }

    try {
      setSavingFood(true);

      const isEditing = Boolean(editingFood);

      const url = isEditing
        ? `${API_URL}/food-items/${editingFood._id}`
        : `${API_URL}/food-items`;

      const response = await fetch(url, {
        method: isEditing ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${getToken()}`,
        },
        body: JSON.stringify({
          ...foodForm,
          price: Number(foodForm.price),
          restaurant: selectedRestaurant,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Food item save failed");
      }

      alert(
        isEditing
          ? "Food item updated successfully!"
          : "Food item added successfully!"
      );

      setShowFoodForm(false);
      setEditingFood(null);
      setFoodForm(emptyFood);

      await fetchFoodItems(selectedRestaurant);
    } catch (error) {
      alert(error.message);
    } finally {
      setSavingFood(false);
    }
  };

  // DELETE FOOD ITEM
  const deleteFoodItem = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this food item?"
    );

    if (!confirmDelete) return;

    try {
      const response = await fetch(`${API_URL}/food-items/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${getToken()}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Food item delete failed");
      }

      alert("Food item deleted successfully!");

      await fetchFoodItems(selectedRestaurant);
    } catch (error) {
      alert(error.message);
    }
  };

  // DASHBOARD STATISTICS
  const totalRevenue = orders.reduce(
    (total, order) => total + (order.total || 0),
    0
  );

  const deliveredOrders = orders.filter(
    (order) => order.status === "Delivered"
  ).length;

  const pendingOrders = orders.filter(
    (order) => !["Delivered", "Cancelled"].includes(order.status)
  ).length;

  if (loading) {
    return <div className="admin-loading">Loading Dashboard...</div>;
  }

  return (
    <div className="admin-dashboard">

      {/* SIDEBAR */}
      <aside className="admin-sidebar">
        <h2 className="admin-logo">
          Food<span>Express.</span>
        </h2>

        <div className="admin-profile">
          <div className="admin-avatar">A</div>
          <div>
            <h4>Administrator</h4>
            <p>Super Admin</p>
          </div>
        </div>

        <nav className="admin-nav">
          <a href="#overview" className="active">
            <span>▦</span> Overview
          </a>

          <a href="#orders">
            <span>💻</span> Orders
          </a>

          <a href="#restaurants">
            <span>🏨</span> Restaurants
          </a>

          <a href="#food-items">
            <span>🍔</span> Food Items
          </a>

          <a href="#users">
            <span>🙎‍♂️</span> Customers
          </a>
        </nav>

        <div className="admin-sidebar-bottom">
          <p>FoodExpress Admin Panel</p>
          <small>Version 1.0.0</small>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="admin-main">

        <header className="admin-header">
          <div>
            <h1>Dashboard Overview</h1>
            <p>Welcome back! Here's what's happening today.</p>
          </div>

          <button
            className="admin-refresh-btn"
            onClick={() => {
              fetchOrders();
              fetchRestaurants();
              fetchFoodItems(selectedRestaurant);
            }}
          >
            ↻ Refresh
          </button>
        </header>

        {error && (
          <div className="admin-error">
            {error}
            <button onClick={fetchOrders}>Try Again</button>
          </div>
        )}

        {/* STATISTICS */}
        <section className="admin-stats" id="overview">

          <div className="admin-stat-card">
            <div className="stat-icon orange">▤</div>
            <p>Total Orders</p>
            <h2>{orders.length}</h2>
            <small>All customer orders</small>
          </div>

          <div className="admin-stat-card">
            <div className="stat-icon green">₹</div>
            <p>Total Order Value</p>
            <h2>₹{totalRevenue.toLocaleString("en-IN")}</h2>
            <small>Value of all orders</small>
          </div>

          <div className="admin-stat-card">
            <div className="stat-icon blue">✓</div>
            <p>Delivered Orders</p>
            <h2>{deliveredOrders}</h2>
            <small>Successfully delivered</small>
          </div>

          <div className="admin-stat-card">
            <div className="stat-icon purple">◷</div>
            <p>Active Orders</p>
            <h2>{pendingOrders}</h2>
            <small>Currently in progress</small>
          </div>

        </section>

        {/* ORDERS SECTION */}
        <section className="admin-orders-section" id="orders">

          <div className="admin-section-header">
            <div>
              <h2>Recent Orders</h2>
              <p>Manage and track customer orders</p>
            </div>

            <span className="admin-order-count">
              {orders.length} Orders
            </span>
          </div>

          {orders.length === 0 ? (
            <div className="admin-empty">
              No orders found.
            </div>
          ) : (
            <div className="admin-table-wrapper">
              <table className="admin-orders-table">

                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Customer</th>
                    <th>Items</th>
                    <th>Total</th>
                    <th>Payment</th>
                    <th>Status</th>
                    <th>Update Status</th>
                  </tr>
                </thead>

                <tbody>
                  {orders.map((order) => (
                    <tr key={order._id}>

                      <td>
                        <strong>{order.orderId}</strong>
                      </td>

                      <td>
                        <div className="admin-customer">
                          <strong>{order.customer?.name}</strong>
                          <small>{order.customer?.phone}</small>
                        </div>
                      </td>

                      <td>{order.items?.length || 0} Items</td>

                      <td>
                        <strong>₹{order.total}</strong>
                      </td>

                      <td>{order.paymentMethod}</td>

                      <td>
                        <span
                          className={`status-badge ${
                            (order.status || "")
                              .toLowerCase()
                              .replaceAll(" ", "-")
                          }`}
                        >
                          {order.status}
                        </span>
                      </td>

                      <td>
                        <select
                          className="admin-status-select"
                          value={order.status}
                          disabled={updatingId === order.orderId}
                          onChange={(e) =>
                            updateStatus(order.orderId, e.target.value)
                          }
                        >
                          {statuses.map((status) => (
                            <option key={status} value={status}>
                              {status}
                            </option>
                          ))}
                        </select>

                        {updatingId === order.orderId && (
                          <small>Updating...</small>
                        )}
                      </td>

                    </tr>
                  ))}
                </tbody>

              </table>
            </div>
          )}

        </section>

        {/* RESTAURANT MANAGEMENT */}
        <section className="admin-orders-section" id="restaurants">

          <div className="admin-section-header">
            <div>
              <h2>Manage Restaurants</h2>
              <p>Add, edit and delete restaurants</p>
            </div>

            <button
              className="admin-refresh-btn"
              onClick={openAddForm}
            >
              + Add Restaurant
            </button>
          </div>

          {showRestaurantForm && (
            <div className="restaurant-admin-form">

              <h3>
                {editingRestaurant
                  ? "Edit Restaurant"
                  : "Add New Restaurant"}
              </h3>

              <form onSubmit={handleRestaurantSubmit}>

                <div className="restaurant-form-grid">

                  <input
                    type="text"
                    name="name"
                    placeholder="Restaurant Name"
                    value={restaurantForm.name}
                    onChange={handleRestaurantChange}
                    required
                  />

                  <input
                    type="text"
                    name="cuisine"
                    placeholder="Cuisine"
                    value={restaurantForm.cuisine}
                    onChange={handleRestaurantChange}
                    required
                  />

                  <input
                    type="number"
                    name="rating"
                    placeholder="Rating"
                    min="0"
                    max="5"
                    step="0.1"
                    value={restaurantForm.rating}
                    onChange={handleRestaurantChange}
                    required
                  />

                  <input
                    type="text"
                    name="time"
                    placeholder="Delivery Time (20-30 min)"
                    value={restaurantForm.time}
                    onChange={handleRestaurantChange}
                    required
                  />

                  <input
                    type="text"
                    name="price"
                    placeholder="Price (₹200 for two)"
                    value={restaurantForm.price}
                    onChange={handleRestaurantChange}
                    required
                  />

                  <input
                    type="text"
                    name="tag"
                    placeholder="Tag (POPULAR)"
                    value={restaurantForm.tag}
                    onChange={handleRestaurantChange}
                  />

                  <input
                    className="restaurant-image-input"
                    type="url"
                    name="image"
                    placeholder="Restaurant Image URL"
                    value={restaurantForm.image}
                    onChange={handleRestaurantChange}
                    required
                  />

                </div>

                <div className="restaurant-form-actions">

                  <button
                    type="submit"
                    disabled={savingRestaurant}
                    className="restaurant-save-btn"
                  >
                    {savingRestaurant
                      ? "Saving..."
                      : editingRestaurant
                      ? "Update Restaurant"
                      : "Add Restaurant"}
                  </button>

                  <button
                    type="button"
                    className="restaurant-cancel-btn"
                    onClick={() => {
                      setShowRestaurantForm(false);
                      setEditingRestaurant(null);
                      setRestaurantForm(emptyRestaurant);
                    }}
                  >
                    Cancel
                  </button>

                </div>

              </form>
            </div>
          )}

          {restaurantLoading ? (
            <div className="admin-empty">Loading Restaurants...</div>
          ) : restaurants.length === 0 ? (
            <div className="admin-empty">
              No restaurants found. Add your first restaurant!
            </div>
          ) : (
            <div className="admin-restaurant-grid">

              {restaurants.map((restaurant) => (
                <div
                  className="admin-restaurant-card"
                  key={restaurant._id}
                >

                  <img
                    src={restaurant.image}
                    alt={restaurant.name}
                  />

                  <div className="admin-restaurant-info">

                    <span className="admin-restaurant-tag">
                      {restaurant.tag}
                    </span>

                    <h3>{restaurant.name}</h3>
                    <p>{restaurant.cuisine}</p>

                    <div className="admin-restaurant-details">
                      <span>★ {restaurant.rating}</span>
                      <span>{restaurant.time}</span>
                    </div>

                    <strong>{restaurant.price}</strong>

                    <div className="admin-restaurant-actions">

                      <button onClick={() => openEditForm(restaurant)}>
                        ✎ Edit
                      </button>

                      <button onClick={() => deleteRestaurant(restaurant._id)}>
                        🗑 Delete
                      </button>

                    </div>

                  </div>
                </div>
              ))}

            </div>
          )}

        </section>

        {/* FOOD ITEMS MANAGEMENT */}
        <section className="admin-orders-section" id="food-items">

          <div className="admin-section-header">
            <div>
              <h2>Manage Food Items</h2>
              <p>Add, edit and delete food items for each restaurant</p>
            </div>

            <button
              className="admin-refresh-btn"
              onClick={openAddFoodForm}
              disabled={!selectedRestaurant}
            >
              + Add Food Item
            </button>
          </div>

          {/* SELECT RESTAURANT */}
          <div className="food-restaurant-select">

            <label htmlFor="foodRestaurant">
              Select Restaurant
            </label>

            <select
              id="foodRestaurant"
              value={selectedRestaurant}
              onChange={(e) => {
                setSelectedRestaurant(e.target.value);
                setShowFoodForm(false);
                setEditingFood(null);
                setFoodForm(emptyFood);
              }}
            >
              <option value="">Choose Restaurant</option>

              {restaurants.map((restaurant) => (
                <option key={restaurant._id} value={restaurant._id}>
                  {restaurant.name}
                </option>
              ))}
            </select>

          </div>

          {/* FOOD ADD / EDIT FORM */}
          {showFoodForm && (
            <div className="restaurant-admin-form food-admin-form">

              <h3>
                {editingFood ? "Edit Food Item" : "Add New Food Item"}
              </h3>

              <form onSubmit={handleFoodSubmit}>

                <div className="restaurant-form-grid">

                  <input
                    type="text"
                    name="name"
                    placeholder="Food Name"
                    value={foodForm.name}
                    onChange={handleFoodChange}
                    required
                  />

                  <input
                    type="text"
                    name="category"
                    placeholder="Category (Burgers, Pizza...)"
                    value={foodForm.category}
                    onChange={handleFoodChange}
                    required
                  />

                  <input
                    type="number"
                    name="price"
                    placeholder="Price (₹)"
                    min="1"
                    value={foodForm.price}
                    onChange={handleFoodChange}
                    required
                  />

                  <select
                    name="foodType"
                    value={foodForm.foodType}
                    onChange={handleFoodChange}
                    required
                  >
                    <option value="Veg">Veg</option>
                    <option value="Non-Veg">Non-Veg</option>
                  </select>

                  <input
                    className="restaurant-image-input"
                    type="url"
                    name="image"
                    placeholder="Food Image URL"
                    value={foodForm.image}
                    onChange={handleFoodChange}
                    required
                  />

                  <textarea
                    name="description"
                    placeholder="Food Description"
                    value={foodForm.description}
                    onChange={handleFoodChange}
                    required
                  />

                </div>

                <div className="restaurant-form-actions">

                  <button
                    type="submit"
                    disabled={savingFood}
                    className="restaurant-save-btn"
                  >
                    {savingFood
                      ? "Saving..."
                      : editingFood
                      ? "Update Food Item"
                      : "Add Food Item"}
                  </button>

                  <button
                    type="button"
                    className="restaurant-cancel-btn"
                    onClick={() => {
                      setShowFoodForm(false);
                      setEditingFood(null);
                      setFoodForm(emptyFood);
                    }}
                  >
                    Cancel
                  </button>

                </div>

              </form>
            </div>
          )}

          {/* FOOD ITEM LIST */}
          {restaurantLoading ? (
            <div className="admin-empty">Loading Restaurants...</div>
          ) : !selectedRestaurant ? (
            <div className="admin-empty">
              Please add a restaurant first.
            </div>
          ) : foodLoading ? (
            <div className="admin-empty">Loading Food Items...</div>
          ) : foodItems.length === 0 ? (
            <div className="admin-empty">
              No food items found for this restaurant. Add your first food item!
            </div>
          ) : (
            <div className="admin-restaurant-grid">

              {foodItems.map((food) => (
                <div className="admin-restaurant-card" key={food._id}>

                  <img
                    src={food.image}
                    alt={food.name}
                  />

                  <div className="admin-restaurant-info">

                    <span className="admin-restaurant-tag">
                      {food.foodType}
                    </span>

                    <h3>{food.name}</h3>

                    <p>{food.category}</p>

                    <p>{food.description}</p>

                    <div className="admin-restaurant-details">
                      <span>₹{food.price}</span>
                      <span>{food.foodType}</span>
                    </div>

                    <div className="admin-restaurant-actions">

                      <button onClick={() => openEditFoodForm(food)}>
                        ✎ Edit
                      </button>

                      <button onClick={() => deleteFoodItem(food._id)}>
                        🗑 Delete
                      </button>

                    </div>

                  </div>
                </div>
              ))}

            </div>
          )}

        </section>

      </main>
    </div>
  );
}

export default AdminDashboard;
