
import { useEffect, useState } from "react";
import "./RestaurantList.css";

const API_URL = "http://localhost:5000/api/restaurants";

function RestaurantList({ onExplore }) {
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [favorites, setFavorites] = useState(() => {
    try {
      return (
        JSON.parse(
          localStorage.getItem("foodexpress-favorites")
        ) || []
      );
    } catch {
      return [];
    }
  });

  const [search, setSearch] = useState("");
  const [selectedCuisine, setSelectedCuisine] = useState("All");
  const [minRating, setMinRating] = useState("0");

  // FETCH RESTAURANTS FROM MONGODB
  const fetchRestaurants = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(API_URL);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load restaurants.");
      }

      setRestaurants(data.restaurants || []);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRestaurants();
  }, []);

  // SAVE FAVOURITES
  useEffect(() => {
    localStorage.setItem(
      "foodexpress-favorites",
      JSON.stringify(favorites)
    );
  }, [favorites]);

  // TOGGLE FAVOURITE
  const toggleFavorite = (id) => {
    setFavorites((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id]
    );
  };

  // FILTER RESTAURANTS
  const filteredRestaurants = restaurants.filter((restaurant) => {
    const matchesSearch = restaurant.name
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesCuisine =
      selectedCuisine === "All" ||
      restaurant.cuisine
        .toLowerCase()
        .includes(selectedCuisine.toLowerCase());

    const matchesRating =
      Number(restaurant.rating) >= Number(minRating);

    return matchesSearch && matchesCuisine && matchesRating;
  });

  // CLEAR FILTERS
  const clearFilters = () => {
    setSearch("");
    setSelectedCuisine("All");
    setMinRating("0");
  };

  return (
    <section className="restaurant-section" id="restaurants">

      <div className="restaurant-heading">
        <div>
          <span className="restaurant-label">
            TOP RESTAURANTS
          </span>

          <h2>
            Discover <strong>Popular Places</strong>
          </h2>

          <p>
            Explore delicious food from restaurants near you.
          </p>

          <p className="favorite-count">
            ❤️ {favorites.length} Favourite Restaurants
          </p>
        </div>

        <button
          className="view-all-btn"
          onClick={clearFilters}
        >
          Clear Filters ↻
        </button>
      </div>

      {/* SEARCH AND FILTERS */}
      <div className="restaurant-filters">

        <div className="restaurant-search">
          <span>🔍</span>

          <input
            type="text"
            placeholder="Search restaurants..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          value={selectedCuisine}
          onChange={(e) => setSelectedCuisine(e.target.value)}
        >
          <option value="All">All Cuisines</option>
          <option value="Burgers">Burgers</option>
          <option value="Pizza">Pizza</option>
          <option value="Biryani">Biryani</option>
          <option value="Desserts">Desserts</option>
          <option value="Fast Food">Fast Food</option>
          <option value="Italian">Italian</option>
        </select>

        <select
          value={minRating}
          onChange={(e) => setMinRating(e.target.value)}
        >
          <option value="0">All Ratings</option>
          <option value="4.5">4.5+ Rating</option>
          <option value="4.7">4.7+ Rating</option>
          <option value="4.8">4.8+ Rating</option>
          <option value="4.9">4.9+ Rating</option>
        </select>

      </div>

      <p className="results-count">
        Showing {filteredRestaurants.length} of {restaurants.length} restaurants
      </p>

      {/* LOADING */}
      {loading && (
        <div className="no-results">
          <h3>Loading Restaurants...</h3>
          <p>Please wait while we fetch restaurants.</p>
        </div>
      )}

      {/* ERROR */}
      {!loading && error && (
        <div className="no-results">
          <h3>Unable to Load Restaurants</h3>
          <p>{error}</p>

          <button onClick={fetchRestaurants}>
            Try Again
          </button>
        </div>
      )}

      {/* RESTAURANT CARDS */}
      {!loading && !error && (
        <div className="restaurant-grid">

          {filteredRestaurants.length > 0 ? (
            filteredRestaurants.map((restaurant) => {
              const isFavorite = favorites.includes(restaurant._id);

              return (
                <div
                  className="restaurant-card"
                  key={restaurant._id}
                >

                  <div className="restaurant-image">
                    <img
                      src={restaurant.image}
                      alt={restaurant.name}
                    />

                    <span className="restaurant-tag">
                      {restaurant.tag}
                    </span>

                    <button
                      className={`favorite-btn ${
                        isFavorite ? "active" : ""
                      }`}
                      onClick={() => toggleFavorite(restaurant._id)}
                      aria-label={
                        isFavorite
                          ? "Remove from favourites"
                          : "Add to favourites"
                      }
                      aria-pressed={isFavorite}
                    >
                      {isFavorite ? "♥" : "♡"}
                    </button>
                  </div>

                  <div className="restaurant-info">

                    <div className="restaurant-title-row">
                      <h3>{restaurant.name}</h3>

                      <span className="restaurant-rating">
                        ★ {restaurant.rating}
                      </span>
                    </div>

                    <p className="restaurant-cuisine">
                      {restaurant.cuisine}
                    </p>

                    <div className="restaurant-details">
                      <span>🕒 {restaurant.time}</span>
                      <span>{restaurant.price}</span>
                    </div>

                    <button
                      className="order-now-btn"
                      onClick={() => onExplore(restaurant)}
                    >
                      Explore Restaurant →
                    </button>

                  </div>
                </div>
              );
            })
          ) : (
            <div className="no-results">
              <span>🍽️</span>
              <h3>No Restaurants Found</h3>
              <p>
                Try another restaurant name or change your filters.
              </p>

              <button onClick={clearFilters}>
                Reset Filters
              </button>
            </div>
          )}

        </div>
      )}

    </section>
  );
}

export default RestaurantList;
