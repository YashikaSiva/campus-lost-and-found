import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { db } from "../firebase/config";
import { collection, getDocs, query, orderBy, limit, where } from "firebase/firestore";
import { useAuth } from "../context/AuthContext";
import ItemCard from "../components/ItemCard";

export default function Home() {
  const { user } = useAuth();
  const [recentItems, setRecentItems] = useState([]);
  const [stats, setStats] = useState({
    totalLost: 0,
    totalFound: 0,
    totalReturned: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      // Recent active items for preview
      const lostQ = query(
        collection(db, "lostItems"),
        orderBy("createdAt", "desc"),
        limit(3)
      );
      const foundQ = query(
        collection(db, "foundItems"),
        orderBy("createdAt", "desc"),
        limit(3)
      );

      const [lostSnap, foundSnap] = await Promise.all([
        getDocs(lostQ),
        getDocs(foundQ)
      ]);

      const lostItems = lostSnap.docs
        .map(d => ({ id: d.id, ...d.data() }))
        .filter(i => i.status !== "returned");

      const foundItems = foundSnap.docs
        .map(d => ({ id: d.id, ...d.data() }))
        .filter(i => i.status !== "returned");

      // Interleave lost and found for variety
      const mixed = [];
      const maxLen = Math.max(lostItems.length, foundItems.length);
      for (let i = 0; i < maxLen; i++) {
        if (lostItems[i]) mixed.push(lostItems[i]);
        if (foundItems[i]) mixed.push(foundItems[i]);
      }
      setRecentItems(mixed.slice(0, 4));

      // Stats
      const [allLost, allFound] = await Promise.all([
        getDocs(collection(db, "lostItems")),
        getDocs(collection(db, "foundItems"))
      ]);

      const lostDocs = allLost.docs.map(d => d.data());
      const foundDocs = allFound.docs.map(d => d.data());

      setStats({
        totalLost: lostDocs.length,
        totalFound: foundDocs.length,
        totalReturned:
          lostDocs.filter(i => i.status === "returned").length +
          foundDocs.filter(i => i.status === "returned").length
      });

    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="home-page">

      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-pin">📌</div>
        <h1 className="hero-title">
          Campus Lost & Found
        </h1>
        <p className="hero-subtitle">
          Lost something? Found something? <br />
          Pin it to the board — we'll do the matching.
        </p>

        <div className="hero-actions">
          <Link to="/report-lost">
            <button className="hero-btn lost-btn">
              😟 I Lost Something
            </button>
          </Link>
          <Link to="/report-found">
            <button className="hero-btn found-btn">
              🙌 I Found Something
            </button>
          </Link>
          <Link to="/browse">
            <button className="hero-btn browse-btn">
              📋 Browse Board
            </button>
          </Link>
        </div>

        {!user && (
          <p className="hero-login-hint">
            <Link to="/signup">Create an account</Link> to report items and track matches.
            Already have one? <Link to="/login">Sign in →</Link>
          </p>
        )}
      </section>

      {/* Stats Strip */}
      {!loading && (
        <section className="stats-strip">
          <div className="stat-strip-item">
            <span className="stat-strip-number lost-color">{stats.totalLost}</span>
            <span className="stat-strip-label">Items Reported Lost</span>
          </div>
          <div className="stat-strip-divider">·</div>
          <div className="stat-strip-item">
            <span className="stat-strip-number found-color">{stats.totalFound}</span>
            <span className="stat-strip-label">Items Reported Found</span>
          </div>
          <div className="stat-strip-divider">·</div>
          <div className="stat-strip-item">
            <span className="stat-strip-number" style={{ color: "#E8A33D" }}>
              {stats.totalReturned}
            </span>
            <span className="stat-strip-label">Successfully Returned</span>
          </div>
        </section>
      )}

      {/* How It Works */}
      <section className="how-it-works">
        <h2 className="section-title">How It Works</h2>
        <div className="steps-grid">
          <div className="step-card">
            <div className="step-number">01</div>
            <div className="step-icon">📌</div>
            <h3>Pin Your Report</h3>
            <p>Report a lost or found item with details — location, date, description, photo.</p>
          </div>
          <div className="step-card">
            <div className="step-number">02</div>
            <div className="step-icon">🔍</div>
            <h3>Smart Matching</h3>
            <p>Our engine scans all reports and scores matches by category, location, date & keywords.</p>
          </div>
          <div className="step-card">
            <div className="step-number">03</div>
            <div className="step-icon">🙋</div>
            <h3>Claim It</h3>
            <p>Found a match? Submit a claim. Admin verifies ownership and reveals contact details.</p>
          </div>
          <div className="step-card">
            <div className="step-number">04</div>
            <div className="step-icon">✅</div>
            <h3>Get It Back</h3>
            <p>Contact the finder, collect your item, and mark it as received. Done.</p>
          </div>
        </div>
      </section>

      {/* Unique Features Strip */}
      <section className="features-strip">
        <h2 className="section-title">What Makes Us Different</h2>
        <div className="features-grid">
          <div className="feature-card">
            <span className="feature-icon">🔒</span>
            <h3>Anonymous Reporting</h3>
            <p>Finders can report without revealing identity. Contact only shared after verified claim.</p>
          </div>
          <div className="feature-card">
            <span className="feature-icon">🤖</span>
            <h3>Smart Match Engine</h3>
            <p>No manual searching. Our algorithm finds your item across all reports automatically.</p>
          </div>
          <div className="feature-card">
            <span className="feature-icon">⭐</span>
            <h3>Trust Score System</h3>
            <p>Honest reporters earn badges. Verified Guardian status builds campus trust.</p>
          </div>
          <div className="feature-card">
            <span className="feature-icon">📋</span>
            <h3>Item Timeline</h3>
            <p>Track every item from reported → matched → claimed → returned in real time.</p>
          </div>
        </div>
      </section>

      {/* Recent Items Preview */}
      {recentItems.length > 0 && (
        <section className="recent-section">
          <div className="recent-header">
            <h2 className="section-title">Recently on the Board</h2>
            <Link to="/browse" className="view-all-link">
              View all →
            </Link>
          </div>
          <div className="notice-board recent-board">
            {recentItems.map(item => (
              <ItemCard key={item.id} item={item} />
            ))}
          </div>
        </section>
      )}

      {/* CTA Bottom */}
      <section className="cta-section">
        <div className="cta-card">
          <div className="cta-pin">📌</div>
          <h2>Lost something recently?</h2>
          <p>The sooner you report it, the higher your chances of getting it back.</p>
          <div className="cta-actions">
            {user ? (
              <>
                <Link to="/report-lost">
                  <button className="hero-btn lost-btn">Report Lost Item</button>
                </Link>
                <Link to="/report-found">
                  <button className="hero-btn found-btn">Report Found Item</button>
                </Link>
              </>
            ) : (
              <Link to="/signup">
                <button className="hero-btn found-btn">Get Started — It's Free</button>
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="home-footer">
        <p>📌 Campus Lost & Found · Built for students, by students</p>
        <p style={{ fontSize: "0.8rem", marginTop: "0.3rem" }}>
          <Link to="/admin-login" style={{ color: "#b0a89f", textDecoration: "none" }}>
            Admin Portal
          </Link>
        </p>
      </footer>

    </div>
  );
}