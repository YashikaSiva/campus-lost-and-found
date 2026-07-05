import { Link } from "react-router-dom";

export default function MatchCard({ match, onClaim, claiming, isOwner }) {
  const score = match.matchScore;

  // Score color
  const scoreColor =
    score >= 70 ? "#3D7A5C" :
    score >= 40 ? "#E8A33D" :
    "#C44536";

  const scoreLabel =
    score >= 70 ? "Strong Match" :
    score >= 40 ? "Possible Match" :
    "Weak Match";

  return (
    <div className="match-card">
      {/* Stamp — the signature UI element */}
      <div className="match-stamp" style={{ borderColor: scoreColor, color: scoreColor }}>
        <span className="stamp-score">{score}%</span>
        <span className="stamp-label">{scoreLabel}</span>
      </div>

      {/* Match Item Info */}
      <div className="match-info">
        {match.imageUrl && (
          <img src={match.imageUrl} alt={match.title} className="match-img" />
        )}

        <h3 className="match-title">{match.title}</h3>

        <div className="match-meta">
          <span>📍 {match.location}</span>
          <span>📅 {match.date}</span>
          <span>🏷️ {match.category}</span>
          {match.color && <span>🎨 {match.color}</span>}
        </div>

        {match.description && (
          <p className="match-desc">
            {match.description.slice(0, 100)}
            {match.description.length > 100 ? "..." : ""}
          </p>
        )}

        {match.isAnonymous && (
          <p className="match-anon">🔒 Reported anonymously</p>
        )}
      </div>

      {/* Score Breakdown */}
      <div className="score-breakdown">
        <div className="score-bar-wrap">
          <span>Match Score</span>
          <div className="score-bar-bg">
            <div
              className="score-bar-fill"
              style={{
                width: `${score}%`,
                background: scoreColor
              }}
            ></div>
          </div>
          <span style={{ color: scoreColor, fontWeight: 700 }}>{score}%</span>
        </div>
      </div>

      {/* Actions */}
      <div className="match-actions">
        <Link to={`/item/${match.id}`} className="btn-view-match">
          View Item
        </Link>
        {isOwner && (
          <button
            className="btn-claim"
            onClick={onClaim}
            disabled={claiming}
          >
            {claiming ? "Submitting..." : "🙋 This is Mine!"}
          </button>
        )}
      </div>
    </div>
  );
}