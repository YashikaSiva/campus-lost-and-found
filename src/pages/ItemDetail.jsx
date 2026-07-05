import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { db } from "../firebase/config";
import {
  doc, getDoc, collection,
  getDocs, addDoc, serverTimestamp
} from "firebase/firestore";
import { useAuth } from "../context/AuthContext";
import { getTopMatches } from "../utils/matchEngine";
import MatchCard from "../components/MatchCard";
import StatusTimeline from "../components/StatusTimeline";
import toast from "react-hot-toast";

export default function ItemDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [item, setItem] = useState(null);
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [claiming, setClaiming] = useState(false);

  useEffect(() => {
    fetchItem();
  }, [id]);

  const fetchItem = async () => {
    setLoading(true);
    try {
      // Try lostItems first
      let docRef = doc(db, "lostItems", id);
      let docSnap = await getDoc(docRef);

      if (!docSnap.exists()) {
        // Try foundItems
        docRef = doc(db, "foundItems", id);
        docSnap = await getDoc(docRef);
      }

      if (!docSnap.exists()) {
        toast.error("Item not found");
        navigate("/browse");
        return;
      }

      const itemData = { id: docSnap.id, ...docSnap.data() };
      setItem(itemData);
      await fetchMatches(itemData);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchMatches = async (itemData) => {
    try {
      const oppositeCollection = itemData.type === "lost" ? "foundItems" : "lostItems";
      const snap = await getDocs(collection(db, oppositeCollection));
      const oppositeItems = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      const topMatches = getTopMatches(itemData, oppositeItems, 20);
      setMatches(topMatches);
    } catch (err) {
      console.error(err);
    }
  };

  const handleClaim = async (matchedItem) => {
    if (!user) { toast.error("Please login to claim"); return; }
    setClaiming(true);
    try {
      await addDoc(collection(db, "claims"), {
        claimantUid: user.uid,
        claimantName: user.displayName,
        lostItemId: item.type === "lost" ? item.id : matchedItem.id,
        foundItemId: item.type === "found" ? item.id : matchedItem.id,
        matchScore: matchedItem.matchScore,
        status: "pending",
        createdAt: serverTimestamp()
      });
      toast.success("Claim submitted! Admin will verify shortly 🎉");
      // Re-fetch to get updated status
      await fetchItem();
    } catch (err) {
      toast.error("Failed to submit claim");
      console.error(err);
    } finally {
      setClaiming(false);
    }
  };

  // Determine if contact should be visible to current user
  const showContact = (item) => {
    if (!item || item.type === "lost") return false;

    // Non-anonymous: always show contact
    if (!item.isAnonymous && item.finderContact) return true;

    // Anonymous: only show if admin approved and revealed to this user
    if (item.isAnonymous && item.contactRevealed && item.revealedTo === user?.uid) return true;

    return false;
  };

  if (loading) return <div className="loading-state"><p>Loading item...</p></div>;
  if (!item) return null;

  const isLost = item.type === "lost";
  const isOwner = user?.uid === item.reportedBy;
  const canSeeContact = showContact(item);

  return (
    <div className="detail-page">
      <div className="detail-card">

        {/* Header */}
        <div className="detail-header">
          <span
            className="form-badge"
            style={{ background: isLost ? "#C44536" : "#3D7A5C", color: "white" }}
          >
            {isLost ? "LOST" : "FOUND"}
          </span>
          {item.isAnonymous && (
            <span className="anon-badge">🔒 Anonymous Report</span>
          )}
        </div>

        {/* Image */}
        {item.imageUrl && (
          <img src={item.imageUrl} alt={item.title} className="detail-img" />
        )}

        {/* Title */}
        <h1 className="detail-title">{item.title}</h1>

        {/* Meta Grid */}
        <div className="detail-meta-grid">
          <div className="detail-meta-item">
            <span className="meta-label">📍 Location</span>
            <span className="meta-value">{item.location}</span>
          </div>
          <div className="detail-meta-item">
            <span className="meta-label">📅 Date</span>
            <span className="meta-value">{item.date}</span>
          </div>
          <div className="detail-meta-item">
            <span className="meta-label">🏷️ Category</span>
            <span className="meta-value">{item.category}</span>
          </div>
          {item.color && (
            <div className="detail-meta-item">
              <span className="meta-label">🎨 Color</span>
              <span className="meta-value">{item.color}</span>
            </div>
          )}
        </div>

        {/* Description */}
        {item.description && (
          <div className="detail-description">
            <h3>Description</h3>
            <p>{item.description}</p>
          </div>
        )}

        {/* Reporter */}
        <div className="detail-reporter">
          <span>Reported by: </span>
          <strong>
            {item.isAnonymous ? "🔒 Anonymous User" : item.reporterName}
          </strong>
        </div>

        {/* Contact Section — only for found items */}
        {!isLost && (
          <>
            {canSeeContact ? (
              <div className="detail-contact">
                <h3>Contact Finder</h3>
                {item.isAnonymous && (
                  <p style={{ fontSize: "0.85rem", color: "#3D7A5C", marginBottom: "0.5rem" }}>
                    ✅ Your claim was verified! Finder's contact has been revealed:
                  </p>
                )}
                <p style={{ fontSize: "1.1rem", fontWeight: 700 }}>
                  📞 {item.finderContact}
                </p>
              </div>
            ) : item.isAnonymous ? (
              <div className="anonymous-notice">
                🔒 This item was reported anonymously. Contact details will be
                shared only after admin verifies your claim.
              </div>
            ) : null}
          </>
        )}

        {/* Status Timeline */}
        <StatusTimeline status={item.status} type={item.type} />
      </div>

      {/* Smart Matches Section */}
      <div className="matches-section">
        <div className="matches-header">
          <h2>
            🔍 {isLost ? "Possible Matches Found" : "Lost Items This Might Belong To"}
          </h2>
          <p>
            {matches.length > 0
              ? `${matches.length} potential match${matches.length > 1 ? "es" : ""} found based on category, location, date & description`
              : "No strong matches found yet. Check back later as more items are reported."}
          </p>
        </div>

        {matches.length > 0 && (
          <div className="matches-grid">
            {matches.map(match => (
              <MatchCard
                key={match.id}
                match={match}
                onClaim={() => handleClaim(match)}
                claiming={claiming}
                isOwner={isOwner}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}