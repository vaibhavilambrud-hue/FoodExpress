
import "./FoodCategories.css";

const categories = [
  { name: "Pizza", icon: "🍕", count: "25+ Items" },
  { name: "Burgers", icon: "🍔", count: "30+ Items" },
  { name: "Biryani", icon: "🍛", count: "20+ Items" },
  { name: "Chinese", icon: "🥡", count: "18+ Items" },
  { name: "Desserts", icon: "🍰", count: "15+ Items" },
  { name: "Drinks", icon: "🥤", count: "12+ Items" },
];

function FoodCategories() {
  return (
    <section className="categories-section" id="popular-foods">
      <div className="section-heading">
        <span>EXPLORE MENU</span>
        <h2>What's on your <strong>mind?</strong></h2>
        <p>Choose your favourite food category.</p>
      </div>

      <div className="categories-grid">
        {categories.map((category) => (
          <div className="category-card" key={category.name}>
            <div className="category-icon">{category.icon}</div>
            <h3>{category.name}</h3>
            <p>{category.count}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export default FoodCategories;
