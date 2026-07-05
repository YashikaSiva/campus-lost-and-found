// Tokenize text into words
const tokenize = (text) => {
  if (!text) return [];
  return text.toLowerCase().split(/\s+/).filter(w => w.length > 2);
};

// Cosine-like keyword overlap score
const keywordScore = (text1, text2) => {
  const words1 = new Set(tokenize(text1));
  const words2 = new Set(tokenize(text2));
  if (words1.size === 0 || words2.size === 0) return 0;
  const intersection = [...words1].filter(w => words2.has(w));
  return intersection.length / Math.max(words1.size, words2.size);
};

// Date proximity score (closer dates = higher score)
const dateScore = (date1, date2) => {
  if (!date1 || !date2) return 0;
  const diff = Math.abs(new Date(date1) - new Date(date2));
  const days = diff / (1000 * 60 * 60 * 24);
  if (days <= 1) return 1;
  if (days <= 3) return 0.8;
  if (days <= 7) return 0.5;
  if (days <= 14) return 0.2;
  return 0;
};

// Main match scorer
export const computeMatchScore = (lostItem, foundItem) => {
  let score = 0;

  // Category match — 35%
  if (lostItem.category && foundItem.category &&
      lostItem.category === foundItem.category) {
    score += 35;
  }

  // Location match — 25%
  if (lostItem.location && foundItem.location &&
      lostItem.location === foundItem.location) {
    score += 25;
  }

  // Date proximity — 15%
  score += dateScore(lostItem.date, foundItem.date) * 15;

  // Color match — 10%
  if (lostItem.color && foundItem.color &&
      lostItem.color.toLowerCase() === foundItem.color.toLowerCase()) {
    score += 10;
  }

  // Keyword overlap in title + description — 15%
  const lostText = `${lostItem.title} ${lostItem.description}`;
  const foundText = `${foundItem.title} ${foundItem.description}`;
  score += keywordScore(lostText, foundText) * 15;

  return Math.round(score);
};

// Get top matches for a lost item from found items list
export const getTopMatches = (lostItem, foundItems, threshold = 20) => {
  return foundItems
    .map(foundItem => ({
      ...foundItem,
      matchScore: computeMatchScore(lostItem, foundItem)
    }))
    .filter(item => item.matchScore >= threshold)
    .sort((a, b) => b.matchScore - a.matchScore)
    .slice(0, 5); // top 5 matches
};