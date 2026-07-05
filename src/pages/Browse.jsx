import { useState, useEffect } from "react";
import { db } from "../firebase/config";
import { collection, getDocs, orderBy, query } from "firebase/firestore";
import ItemCard from "../components/ItemCard";

export default function Browse() {
  const [lostItems, setLostItems] = useState([]);
  const [foundItems, setFoundItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("all");
  const [filters, setFilters] = useState({
    category: "",
    location: "",
    search: ""
  });

  const CATEGORIES = [
    "Electronics", "ID Card / Documents", "Keys",
    "Bag / Wallet", "Clothing", "Books / Notes",
    "Jewellery", "Sports Equipment", "Water Bottle",
    "Stationery", "Other"
  ];

  const LOCATIONS = [
    "Library", "Canteen", "Main Block", "Sports Ground",
    "Hostel", "Parking Area", "Lab Block", "Auditorium",
    "Bus Stop", "Department", "Other"
  ];

  useEffect(() => {
    fetchItems();
  }, []);

  const fetchItems = async () => {
    try {
      const lostQ = query(collection(db, "lostItems"), orderBy("createdAt", "desc"));
      const foundQ = query(collection(db, "foundItems"), orderBy("createdAt", "desc"));

      const [lostSnap, foundSnap] = await Promise.all([
        getDocs(lostQ),
        getDocs(foundQ)
      ]);

      setLostItems(lostSnap.docs.map(d => ({ id: d.id, ...d.data() })));
      setFoundItems(foundSnap.docs.map(d => ({ id: d.id, ...d.data() })));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Filter logic
  const filterItems = (items) => {
    return items.filter(item => {
      const matchCategory = !filters.category || item.category === filters.category;
      const matchLocation = !filters.location || item.location === filters.location;
      const matchSearch = !filters.search ||
        item.title?.toLowerCase().includes(filters.search.toLowerCase()) ||
        item.description?.toLowerCase().includes(filters.search.toLowerCase());
      return matchCategory && matchLocation && matchSearch;
    });
  };

  const displayItems = () => {
    if (activeTab === "lost") return filterItems(lostItems);
    if (activeTab === "found") return filterItems(foundItems);
    return [
      ...filterItems(lostItems),
      ...filterItems(foundItems)
    ].sort((a, b) => {
      const aTime = a.createdAt?.seconds || 0;
      const bTime = b.createdAt?.seconds || 0;
      return bTime - aTime;
    });
  };

  const items = displayItems();

  return (
    <div className="browse-page">
      {/* Header */}
      <div className="browse-header">
        <h1>📌 Notice Board</h1>
        <p>Browse lost and found items across campus</p>
      </div>

      {/* Search Bar */}
      <div className="search-bar">
        <input
          type="text"
          placeholder="🔍 Search by item name or description..."
          value={filters.search}
          onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
        />
      </div>

      {/* Filters */}
      <div className="filter-bar">
        <select
          value={filters.category}
          onChange={(e) => setFilters(prev => ({ ...prev, category: e.target.value }))}
        >
          <option value="">All Categories</option>
          {CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
        </select>

        <select
          value={filters.location}
          onChange={(e) => setFilters(prev => ({ ...prev, location: e.target.value }))}
        >
          <option value="">All Locations</option>
          {LOCATIONS.map(loc => <option key={loc} value={loc}>{loc}</option>)}
        </select>

        <button
          className="btn-clear"
          onClick={() => setFilters({ category: "", location: "", search: "" })}
        >
          Clear Filters
        </button>
      </div>

      {/* Tabs */}
      <div className="tab-bar">
        {["all", "lost", "found"].map(tab => (
          <button
            key={tab}
            className={`tab-btn ${activeTab === tab ? "active" : ""}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab === "all" && `All (${filterItems(lostItems).length + filterItems(foundItems).length})`}
            {tab === "lost" && `🔴 Lost (${filterItems(lostItems).length})`}
            {tab === "found" && `🟢 Found (${filterItems(foundItems).length})`}
          </button>
        ))}
      </div>

      {/* Board */}
      {loading ? (
        <div className="loading-state">
          <p>Loading the board...</p>
        </div>
      ) : items.length === 0 ? (
        <div className="empty-state">
          <p>📭 No items found. Try adjusting your filters.</p>
        </div>
      ) : (
        <div className="notice-board">
          {items.map(item => (
            <ItemCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </div>
  );
}
const fetchItems = async () => {
  try {
    const lostQ = query(collection(db, "lostItems"), orderBy("createdAt", "desc"));
    const foundQ = query(collection(db, "foundItems"), orderBy("createdAt", "desc"));

    const [lostSnap, foundSnap] = await Promise.all([
      getDocs(lostQ),
      getDocs(foundQ)
    ]);

    // Filter out returned items from browse board
    setLostItems(
      lostSnap.docs
        .map(d => ({ id: d.id, ...d.data() }))
        .filter(item => item.status !== "returned")
    );
    setFoundItems(
      foundSnap.docs
        .map(d => ({ id: d.id, ...d.data() }))
        .filter(item => item.status !== "returned")
    );
  } catch (err) {
    console.error(err);
  } finally {
    setLoading(false);
  }
};