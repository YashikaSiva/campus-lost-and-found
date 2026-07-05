// Badge based on trust score
export const getTrustBadge = (score) => {
  if (score >= 50) return { label: "Trusted Guardian", icon: "🏅", color: "#3D7A5C" };
  if (score >= 30) return { label: "Reliable Reporter", icon: "⭐", color: "#E8A33D" };
  if (score >= 10) return { label: "Active Member", icon: "✔️", color: "#7a6f65" };
  return { label: "New Member", icon: "🌱", color: "#7a6f65" };
};

// Points awarded per action
export const TRUST_POINTS = {
  reportFound: 5,       // reporting a found item
  reportLost: 2,        // reporting a lost item
  successfulMatch: 20,  // when your report leads to a confirmed return
  claimVerified: 10     // when your claim gets verified by admin
};