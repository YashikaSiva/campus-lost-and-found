import { useState, useEffect } from "react";
import { db } from "../firebase/config";

import {
  collection, query, where,
  getDocs, doc, getDoc, updateDoc
} from "firebase/firestore";
import { useAuth } from "../context/AuthContext";
import { useNavigate, Link } from "react-router-dom";
import { getTrustBadge } from "../utils/trustScore";
import toast from "react-hot-toast";

export default function MyItems() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [lostItems, setLostItems] = useState([]);
  const [foundItems, setFoundItems] = useState([]);
  const [claims, setClaims] = useState([]);
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("lost");

  useEffect(() => {
    if (!user) { navigate("/login"); return; }
    fetchAll();
  }, [user]);

  const fetchAll = async () => {
    try {
      const userDoc = await getDoc(doc(db, "users", user.uid));
      if (userDoc.exists()) setUserProfile(userDoc.data());

      const lostQ = query(collection(db, "lostItems"), where("reportedBy", "==", user.uid));
      const lostSnap = await getDocs(lostQ);
      setLostItems(lostSnap.docs.map(d => ({ id: d.id, ...d.data() })));

      const foundQ = query(collection(db, "foundItems"), where("reportedBy", "==", user.uid));
      const foundSnap = await getDocs(foundQ);
      setFoundItems(foundSnap.docs.map(d => ({ id: d.id, ...d.data() })));

      const claimsQ = query(collection(db, "claims"), where("claimantUid", "==", user.uid));
      const claimsSnap = await getDocs(claimsQ);
      setClaims(claimsSnap.docs.map(d => ({ id: d.id, ...d.data() })));

    } catch (err) {
      console.error(err);
      toast.error("Failed to load your items");
    } finally {
      setLoading(false);
    }
  };

  if (!user) return null;
  if (loading) return <div className="loading-state"><p>Loading your board...</p></div>;

  const trustScore = userProfile?.trustScore || 0;
  const badge = getTrustBadge(trustScore);

  // Active items only — hide returned items from display
  const activeLostItems = lostItems.filter(i => i.status !== "returned");
  const activeFoundItems = foundItems.filter(i => i.status !== "returned");

  return (
    <div className="myitems-page">

      {/* Profile & Trust Score Card */}
      <div className="profile-card">
        <div className="profile-left">
          <div className="profile-avatar">
            {user.displayName?.charAt(0).toUpperCase()}
          </div>
          <div className="profile-info">
            <h2>{user.displayName}</h2>
            <p>{user.email}</p>
          </div>
        </div>

        <div className="trust-section">
          <div className="trust-badge" style={{ borderColor: badge.color, color: badge.color }}>
            <span className="trust-icon">{badge.icon}</span>
            <span className="trust-label">{badge.label}</span>
          </div>
          <div className="trust-score-wrap">
            <span className="trust-score-number" style={{ color: badge.color }}>
              {trustScore}
            </span>
            <span className="trust-score-label">Trust Points</span>
          </div>
          <div className="trust-bar-bg">
            <div
              className="trust-bar-fill"
              style={{
                width: `${Math.min(trustScore, 50) / 50 * 100}%`,
                background: badge.color
              }}
            ></div>
          </div>
          <p className="trust-tip">
            {trustScore < 10 && "Report found items to earn trust points 🌱"}
            {trustScore >= 10 && trustScore < 30 && "Keep reporting to level up! ⭐"}
            {trustScore >= 30 && trustScore < 50 && "Almost at Trusted Guardian! 🏅"}
            {trustScore >= 50 && "You're a Trusted Guardian of this campus! 🏅"}
          </p>
        </div>

        <div className="profile-stats">
          <div className="stat-item">
            <span className="stat-number lost-color">{lostItems.length}</span>
            <span className="stat-label">Lost Reports</span>
          </div>
          <div className="stat-item">
            <span className="stat-number found-color">{foundItems.length}</span>
            <span className="stat-label">Found Reports</span>
          </div>
          <div className="stat-item">
            <span className="stat-number">{claims.length}</span>
            <span className="stat-label">Claims Made</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="tab-bar">
        {[
          { key: "lost", label: `🔴 My Lost Items (${activeLostItems.length})` },
          { key: "found", label: `🟢 My Found Items (${activeFoundItems.length})` },
          { key: "claims", label: `🙋 My Claims (${claims.length})` }
        ].map(tab => (
          <button
            key={tab.key}
            className={`tab-btn ${activeTab === tab.key ? "active" : ""}`}
            onClick={() => setActiveTab(tab.key)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Lost Items Tab — only active */}
      {activeTab === "lost" && (
        <div className="myitems-grid">
          {activeLostItems.length === 0 ? (
            <div className="empty-state">
              <p>No active lost item reports.</p>
              <Link to="/report-lost">
                <button className="btn-primary" style={{ marginTop: "1rem" }}>
                  Report a Lost Item
                </button>
              </Link>
            </div>
          ) : (
            activeLostItems.map(item => (
              <MyItemCard key={item.id} item={item} />
            ))
          )}
        </div>
      )}

      {/* Found Items Tab — only active */}
      {activeTab === "found" && (
        <div className="myitems-grid">
          {activeFoundItems.length === 0 ? (
            <div className="empty-state">
              <p>No active found item reports.</p>
              <Link to="/report-found">
                <button className="btn-primary" style={{ marginTop: "1rem" }}>
                  Report a Found Item
                </button>
              </Link>
            </div>
          ) : (
            activeFoundItems.map(item => (
              <MyItemCard key={item.id} item={item} />
            ))
          )}
        </div>
      )}

      {/* Claims Tab */}
      {activeTab === "claims" && (
        <div className="claims-list">
          {claims.length === 0 ? (
            <div className="empty-state">
              <p>You haven't made any claims yet.</p>
              <Link to="/browse">
                <button className="btn-primary" style={{ marginTop: "1rem" }}>
                  Browse Board
                </button>
              </Link>
            </div>
          ) : (
            claims.map(claim => (
              <ClaimCard key={claim.id} claim={claim} currentUser={user} />
            ))
          )}
        </div>
      )}
    </div>
  );
}

function MyItemCard({ item }) {
  const isLost = item.type === "lost";
  const statusColors = {
    searching: "#E8A33D",
    available: "#E8A33D",
    matched: "#3D7A5C",
    claimed: "#3D7A5C",
    returned: "#2B2620"
  };

  return (
    <Link to={`/item/${item.id}`} style={{ textDecoration: "none" }}>
      <div className="myitem-card">
        {item.imageUrl && (
          <img src={item.imageUrl} alt={item.title} className="myitem-img" />
        )}
        <div className="myitem-info">
          <div className="myitem-header">
            <span
              className="form-badge"
              style={{
                background: isLost ? "#C44536" : "#3D7A5C",
                color: "white",
                fontSize: "0.65rem"
              }}
            >
              {isLost ? "LOST" : "FOUND"}
            </span>
            <span
              className="status-chip"
              style={{ color: statusColors[item.status] || "#7a6f65" }}
            >
              ● {item.status}
            </span>
          </div>
          <h3 className="myitem-title">{item.title}</h3>
          <div className="myitem-meta">
            <span>📍 {item.location}</span>
            <span>📅 {item.date}</span>
          </div>
          {item.isAnonymous && (
            <span className="anonymous-tag">🔒 Anonymous</span>
          )}
        </div>
      </div>
    </Link>
  );
}

function ClaimCard({ claim, currentUser }) {
  const [foundItem, setFoundItem] = useState(null);
  const [loadingContact, setLoadingContact] = useState(true);
  const [marking, setMarking] = useState(false);
  const [marked, setMarked] = useState(false);

  useEffect(() => {
    const fetchFoundItem = async () => {
      if (!claim.foundItemId) return;
      try {
        const docSnap = await getDoc(doc(db, "foundItems", claim.foundItemId));
        if (docSnap.exists()) {
          setFoundItem(docSnap.data());
          // Check if already marked as returned
          if (docSnap.data().status === "returned") setMarked(true);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoadingContact(false);
      }
    };
    fetchFoundItem();
  }, [claim.foundItemId]);

  const handleMarkReceived = async () => {
  setMarking(true);
  try {
    // Update found item
    const foundRef = doc(db, "foundItems", claim.foundItemId);
    await updateDoc(foundRef, { status: "returned" });

    // Update lost item
    const lostRef = doc(db, "lostItems", claim.lostItemId);
    await updateDoc(lostRef, { status: "returned" });

    // Update claim — use "completed" instead of "returned"
    const claimRef = doc(db, "claims", claim.id);
    await updateDoc(claimRef, { status: "completed" });

    setMarked(true);
    toast.success("Item marked as received! 🎉 Thanks for closing the loop.");
  } catch (err) {
    console.error("Mark received error:", err.message, err.code);
    toast.error(`Failed: ${err.message}`);
  } finally {
    setMarking(false);
  }
};

  const statusColors = {
    pending: "#E8A33D",
    approved: "#3D7A5C",
    rejected: "#C44536",
    returned: "#2B2620"
  };

  const statusIcons = {
    pending: "⏳",
    approved: "✅",
    rejected: "❌",
    returned: "📦"
  };

  return (
    <div className="claim-card">
      <div className="claim-status" style={{ color: statusColors[claim.status] }}>
        <span>{statusIcons[claim.status] || "✅"}</span>
        <span style={{ fontWeight: 700, textTransform: "capitalize" }}>
          {marked ? "Received" : claim.status}
        </span>
      </div>

      <div className="claim-info">
        <p>Match Score: <strong>{claim.matchScore}%</strong></p>
        <p style={{ fontSize: "0.8rem", color: "#7a6f65" }}>
          Submitted: {claim.createdAt?.toDate?.()?.toLocaleDateString() || "Recently"}
        </p>
      </div>

      {/* Pending */}
      {claim.status === "pending" && (
        <p className="claim-pending-note">
          ⏳ Admin is reviewing your claim. Check back soon.
        </p>
      )}

      {/* Rejected */}
      {claim.status === "rejected" && (
        <p className="claim-pending-note" style={{ borderColor: "#C44536", color: "#C44536" }}>
          ❌ Your claim was rejected. Contact campus admin for more info.
        </p>
      )}

      {/* Approved — show contact + mark received button */}
      {claim.status === "approved" && (
        <div className="claim-approved-note">
          <p style={{ fontWeight: 700, marginBottom: "0.8rem" }}>
            ✅ Claim approved!
          </p>

          {loadingContact ? (
            <p style={{ fontSize: "0.85rem", color: "#7a6f65" }}>
              Loading contact details...
            </p>
          ) : foundItem ? (
            <>
              <div className="contact-reveal-box">
                <p style={{ fontSize: "0.82rem", color: "#3D7A5C", marginBottom: "0.5rem" }}>
                  {foundItem.isAnonymous
                    ? "🔓 Anonymous finder's contact has been revealed to you:"
                    : "📋 Contact the finder to collect your item:"}
                </p>
                <p style={{ fontSize: "1.2rem", fontWeight: 700, color: "#2B2620" }}>
                  📞 {foundItem.finderContact || "Contact not provided"}
                </p>
                {foundItem.reporterName && foundItem.reporterName !== "Anonymous" && (
                  <p style={{ fontSize: "0.85rem", color: "#5a5248", marginTop: "0.3rem" }}>
                    👤 {foundItem.reporterName}
                  </p>
                )}
              </div>

              {/* Mark as Received button */}
              {!marked ? (
                <button
                  className="btn-mark-received"
                  onClick={handleMarkReceived}
                  disabled={marking}
                  style={{ marginTop: "1rem" }}
                >
                  {marking ? "Marking..." : "📦 I Have Received My Item"}
                </button>
              ) : (
                <div className="received-confirmation">
                  📦 You confirmed receiving this item. Thanks for closing the loop!
                </div>
              )}
            </>
          ) : (
            <p style={{ fontSize: "0.85rem", color: "#7a6f65" }}>
              Could not load contact details. Please contact admin.
            </p>
          )}
        </div>
      )}

      {/* Already returned */}
      {claim.status === "returned" && (
        <div className="received-confirmation">
          📦 Item successfully returned and closed. Thank you!
        </div>
      )}
    </div>
  );
}