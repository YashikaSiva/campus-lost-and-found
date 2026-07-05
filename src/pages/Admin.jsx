import { useState, useEffect } from "react";
import { db } from "../firebase/config";
import {
  collection, getDocs, doc,
  updateDoc, getDoc, query, orderBy
} from "firebase/firestore";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import AdminNavbar from "../components/AdminNavbar";
import toast from "react-hot-toast";

export default function Admin() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("claims");

  const [claims, setClaims] = useState([]);
  const [lostItems, setLostItems] = useState([]);
  const [foundItems, setFoundItems] = useState([]);
  const [users, setUsers] = useState([]);

  useEffect(() => {
    if (!user) {
      navigate("/admin-login");
      return;
    }
    checkAdmin();
  }, [user]);

  const checkAdmin = async () => {
    try {
      const userDoc = await getDoc(doc(db, "users", user.uid));
      const role = userDoc.data()?.role?.trim();
      if (userDoc.exists() && role === "admin") {
        setIsAdmin(true);
        fetchAll();
      } else {
        // Not admin — log them out of admin view
        // but don't disturb their regular session
        navigate("/admin-login");
      }
    } catch (err) {
      console.error(err);
      navigate("/admin-login");
    } finally {
      setLoading(false);
    }
  };

  const fetchAll = async () => {
    try {
      const claimsSnap = await getDocs(
        query(collection(db, "claims"), orderBy("createdAt", "desc"))
      );
      setClaims(claimsSnap.docs.map(d => ({ id: d.id, ...d.data() })));

      const lostSnap = await getDocs(
        query(collection(db, "lostItems"), orderBy("createdAt", "desc"))
      );
      setLostItems(lostSnap.docs.map(d => ({ id: d.id, ...d.data() })));

      const foundSnap = await getDocs(
        query(collection(db, "foundItems"), orderBy("createdAt", "desc"))
      );
      setFoundItems(foundSnap.docs.map(d => ({ id: d.id, ...d.data() })));

      const usersSnap = await getDocs(collection(db, "users"));
      setUsers(usersSnap.docs.map(d => ({ id: d.id, ...d.data() })));

    } catch (err) {
      console.error(err);
    }
  };

  const approveClaim = async (claim) => {
    try {
      // Update claim status
      await updateDoc(doc(db, "claims", claim.id), {
        status: "approved"
      });

      // Update lost item to "claimed" — NOT returned yet
      await updateDoc(doc(db, "lostItems", claim.lostItemId), {
        status: "claimed"
      });

      // Update found item to "claimed" + reveal contact to claimant
      await updateDoc(doc(db, "foundItems", claim.foundItemId), {
        status: "claimed",
        contactRevealed: true,
        revealedTo: claim.claimantUid
      });

      // Add trust points to finder
      const foundItemDoc = await getDoc(doc(db, "foundItems", claim.foundItemId));
      if (foundItemDoc.exists()) {
        const finderUid = foundItemDoc.data().reportedBy;
        const finderDoc = await getDoc(doc(db, "users", finderUid));
        if (finderDoc.exists()) {
          await updateDoc(doc(db, "users", finderUid), {
            trustScore: (finderDoc.data().trustScore || 0) + 20,
            successfulMatches: (finderDoc.data().successfulMatches || 0) + 1
          });
        }
      }

      // Add trust points to claimant
      const claimantDoc = await getDoc(doc(db, "users", claim.claimantUid));
      if (claimantDoc.exists()) {
        await updateDoc(doc(db, "users", claim.claimantUid), {
          trustScore: (claimantDoc.data().trustScore || 0) + 10
        });
      }

      toast.success("Claim approved! Contact revealed to claimant ✅");
      fetchAll();
    } catch (err) {
      toast.error("Failed to approve claim");
      console.error(err);
    }
  };

  const rejectClaim = async (claim) => {
    try {
      await updateDoc(doc(db, "claims", claim.id), { status: "rejected" });
      // Reset item status back to searching/available
      await updateDoc(doc(db, "lostItems", claim.lostItemId), {
        status: "searching"
      });
      await updateDoc(doc(db, "foundItems", claim.foundItemId), {
        status: "available"
      });
      toast.success("Claim rejected");
      fetchAll();
    } catch (err) {
      toast.error("Failed to reject claim");
    }
  };

  const markReturned = async (itemId, collectionName) => {
    try {
      await updateDoc(doc(db, collectionName, itemId), { status: "returned" });
      toast.success("Item marked as returned ✅");
      fetchAll();
    } catch (err) {
      toast.error("Failed to update item");
    }
  };

  // Loading state — dark background
  if (loading) return (
    <div style={{
      background: "#1a1714",
      minHeight: "100vh",
      display: "flex",
      alignItems: "center",
      justifyContent: "center"
    }}>
      <p style={{ color: "#FAF6EE", fontFamily: "Special Elite, cursive" }}>
        Checking access...
      </p>
    </div>
  );

  if (!isAdmin) return null;

  const pendingClaims = claims.filter(c => c.status === "pending");

  return (
    <>
      <AdminNavbar />
      <div className="admin-page">

        <div className="admin-header">
          <h1>🛡️ Admin Dashboard</h1>
          <p>Manage claims, items, and users</p>
        </div>

        {/* Stats Overview */}
        <div className="admin-stats">
          <div className="admin-stat-card">
            <span className="admin-stat-number" style={{ color: "#E8A33D" }}>
              {pendingClaims.length}
            </span>
            <span className="admin-stat-label">Pending Claims</span>
          </div>
          <div className="admin-stat-card">
            <span className="admin-stat-number" style={{ color: "#C44536" }}>
              {lostItems.filter(i => i.status === "searching").length}
            </span>
            <span className="admin-stat-label">Active Lost Items</span>
          </div>
          <div className="admin-stat-card">
            <span className="admin-stat-number" style={{ color: "#3D7A5C" }}>
              {foundItems.filter(i => i.status === "available").length}
            </span>
            <span className="admin-stat-label">Available Found Items</span>
          </div>
          <div className="admin-stat-card">
            <span className="admin-stat-number" style={{ color: "#3D7A5C" }}>
              {claims.filter(i => i.status === "claimed").length}
            </span>
            <span className="admin-stat-label">Claims Approved</span>
          </div>
          <div className="admin-stat-card">
            <span className="admin-stat-number">
              {lostItems.filter(i => i.status === "returned").length +
               foundItems.filter(i => i.status === "returned").length}
            </span>
            <span className="admin-stat-label">Items Returned</span>
          </div>
          <div className="admin-stat-card">
            <span className="admin-stat-number">
              {users.filter(u => u.role !== "admin").length}
            </span>
            <span className="admin-stat-label">Total Users</span>
          </div>
        </div>

        {/* Tabs */}
        <div className="tab-bar" style={{ borderColor: "#3a3530" }}>
          {[
            { key: "claims", label: `🙋 Claims (${claims.length})` },
            { key: "lost", label: `🔴 Lost Items (${lostItems.length})` },
            { key: "found", label: `🟢 Found Items (${foundItems.length})` },
            { key: "users", label: `👥 Users (${users.filter(u => u.role !== "admin").length})` }
          ].map(tab => (
            <button
              key={tab.key}
              className={`tab-btn ${activeTab === tab.key ? "active" : ""}`}
              onClick={() => setActiveTab(tab.key)}
              style={{ color: activeTab === tab.key ? "#FAF6EE" : "#7a6f65" }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Claims Tab */}
        {activeTab === "claims" && (
          <div className="admin-list">
            {claims.length === 0 ? (
              <div className="empty-state" style={{ color: "#7a6f65" }}>
                <p>No claims yet.</p>
              </div>
            ) : (
              claims.map(claim => (
                <div key={claim.id} className="admin-claim-card">
                  <div className="admin-claim-header">
                    <span
                      className="claim-status-badge"
                      style={{
                        background:
                          claim.status === "approved" ? "#3D7A5C" :
                          claim.status === "rejected" ? "#C44536" : "#E8A33D",
                        color: "white"
                      }}
                    >
                      {claim.status.toUpperCase()}
                    </span>
                    <span className="admin-match-score">
                      Match Score: <strong>{claim.matchScore}%</strong>
                    </span>
                  </div>

                  <div className="admin-claim-info">
                    <p><strong>Claimant:</strong> {claim.claimantName}</p>
                    <p><strong>Lost Item ID:</strong> {claim.lostItemId}</p>
                    <p><strong>Found Item ID:</strong> {claim.foundItemId}</p>
                    <p><strong>Submitted:</strong>{" "}
                      {claim.createdAt?.toDate?.()?.toLocaleDateString() || "Recently"}
                    </p>
                  </div>

                  {claim.status === "pending" && (
                    <div className="admin-claim-actions">
                      <button
                        className="btn-approve"
                        onClick={() => approveClaim(claim)}
                      >
                        ✅ Approve & Reveal Contact
                      </button>
                      <button
                        className="btn-reject"
                        onClick={() => rejectClaim(claim)}
                      >
                        ❌ Reject
                      </button>
                    </div>
                  )}

                  {claim.status === "approved" && (
                    <p style={{ fontSize: "0.82rem", color: "#3D7A5C", marginTop: "0.5rem" }}>
                      ✅ Approved — contact revealed to claimant. Mark item as returned after physical handover.
                    </p>
                  )}

                  {claim.status === "rejected" && (
                    <p style={{ fontSize: "0.82rem", color: "#C44536", marginTop: "0.5rem" }}>
                      ❌ Rejected — items reset to active status.
                    </p>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {/* Lost Items Tab */}
        {activeTab === "lost" && (
          <div className="admin-list">
            {lostItems.length === 0 ? (
              <div className="empty-state" style={{ color: "#7a6f65" }}>
                <p>No lost items reported yet.</p>
              </div>
            ) : (
              lostItems.map(item => (
                <AdminItemRow
                  key={item.id}
                  item={item}
                  onMarkReturned={() => markReturned(item.id, "lostItems")}
                />
              ))
            )}
          </div>
        )}

        {/* Found Items Tab */}
        {activeTab === "found" && (
          <div className="admin-list">
            {foundItems.length === 0 ? (
              <div className="empty-state" style={{ color: "#7a6f65" }}>
                <p>No found items reported yet.</p>
              </div>
            ) : (
              foundItems.map(item => (
                <AdminItemRow
                  key={item.id}
                  item={item}
                  onMarkReturned={() => markReturned(item.id, "foundItems")}
                  showContact={true}
                />
              ))
            )}
          </div>
        )}

        {/* Users Tab — excludes admins */}
        {activeTab === "users" && (
          <div className="admin-list">
            {users.filter(u => u.role?.trim() !== "admin").length === 0 ? (
              <div className="empty-state" style={{ color: "#7a6f65" }}>
                <p>No users yet.</p>
              </div>
            ) : (
              users.filter(u => u.role?.trim() !== "admin").map(u => (
                <div key={u.id} className="admin-user-row">
                  <div className="admin-user-avatar">
                    {u.name?.charAt(0).toUpperCase()}
                  </div>
                  <div className="admin-user-info">
                    <strong>{u.name}</strong>
                    <span>{u.email}</span>
                  </div>
                  <div className="admin-user-stats">
                    <span className="trust-chip">⭐ {u.trustScore || 0} pts</span>
                    <span className="role-chip">{u.role || "user"}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

      </div>
    </>
  );
}

function AdminItemRow({ item, onMarkReturned, showContact }) {
  const isLost = item.type === "lost";
  const statusColors = {
    searching: "#E8A33D",
    available: "#E8A33D",
    matched: "#3D7A5C",
    claimed: "#3D7A5C",
    returned: "#7a6f65"
  };

  return (
    <div className="admin-item-row">
      <div className="admin-item-left">
        {item.imageUrl && (
          <img src={item.imageUrl} alt={item.title} className="admin-item-img" />
        )}
        <div>
          <div style={{
            display: "flex", gap: "0.5rem",
            alignItems: "center", marginBottom: "0.3rem"
          }}>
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
            <span style={{
              color: statusColors[item.status] || "#7a6f65",
              fontSize: "0.82rem",
              fontWeight: 600
            }}>
              ● {item.status}
            </span>
          </div>

          <strong style={{ color: "#FAF6EE" }}>{item.title}</strong>
          <p style={{ fontSize: "0.82rem", color: "#7a6f65", marginTop: "0.2rem" }}>
            📍 {item.location} · 📅 {item.date} · 🏷️ {item.category}
          </p>

          {/* Show contact for found items in admin */}
          {showContact && item.isAnonymous && (
            <p style={{ fontSize: "0.82rem", color: "#E8A33D", marginTop: "0.3rem" }}>
              🔒 Anonymous · Contact: {item.finderContact || "Not provided"}
              {item.contactRevealed && (
                <span style={{ color: "#3D7A5C", marginLeft: "0.5rem" }}>
                  ✅ Revealed to claimant
                </span>
              )}
            </p>
          )}
          {showContact && !item.isAnonymous && item.finderContact && (
            <p style={{ fontSize: "0.82rem", color: "#3D7A5C", marginTop: "0.3rem" }}>
              📞 {item.finderContact}
            </p>
          )}
        </div>
      </div>

      {/* Mark Returned button — only show if not already returned */}
      {item.status !== "returned" && (
        <button className="btn-mark-returned" onClick={onMarkReturned}>
          ✅ Mark Returned
        </button>
      )}

      {item.status === "returned" && (
        <span style={{ color: "#7a6f65", fontSize: "0.85rem", fontWeight: 600 }}>
          ✅ Returned
        </span>
      )}
    </div>
  );
}