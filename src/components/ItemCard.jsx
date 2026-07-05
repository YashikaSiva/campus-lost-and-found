import { Link } from "react-router-dom";

export default function ItemCard({ item }) {
  const isLost = item.type === "lost";
  const pinColor = isLost ? "#C44536" : "#3D7A5C";
  const badgeStyle = {
    background: isLost ? "#C44536" : "#3D7A5C",
    color: "white"
  };

  // Random slight rotation for notice board feel
  const rotations = [-1.5, -0.8, 0, 0.8, 1.5, -1.2, 1.2];
  const rotation = rotations[Math.abs(item.id?.charCodeAt(0) || 0) % rotations.length];

  return (
    <Link to={`/item/${item.id}`} style={{ textDecoration: "none" }}>
      <div
        className="item-card"
        style={{ transform: `rotate(${rotation}deg)` }}
      >
        {/* Pin */}
        <div className="pin" style={{ background: pinColor }}></div>

        {/* Badge */}
        <span className="item-type-badge" style={badgeStyle}>
          {isLost ? "LOST" : "FOUND"}
        </span>

        {/* Image */}
        {item.imageUrl && (
          <img src={item.imageUrl} alt={item.title} className="item-card-img" />
        )}

        {/* Content */}
        <h3 className="item-card-title">{item.title}</h3>

        <div className="item-card-meta">
          <span>📍 {item.location}</span>
          <span>📅 {item.date}</span>
        </div>

        <p className="item-card-desc">
          {item.description?.slice(0, 80) || "No description provided"}
          {item.description?.length > 80 ? "..." : ""}
        </p>

        <div className="item-card-footer">
          <span className="item-category">{item.category}</span>
          {item.isAnonymous && (
            <span className="anonymous-tag">🔒 Anonymous</span>
          )}
        </div>
      </div>
    </Link>
  );
}