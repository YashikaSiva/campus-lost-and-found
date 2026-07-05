export const CATEGORIES = [
  "Electronics",
  "ID Card / Documents",
  "Keys",
  "Bag / Wallet",
  "Clothing",
  "Books / Notes",
  "Jewellery",
  "Sports Equipment",
  "Water Bottle",
  "Stationery",
  "Other"
];

export const LOCATIONS = [
  "Library",
  "Canteen",
  "Main Block",
  "Sports Ground",
  "Hostel",
  "Parking Area",
  "Lab Block",
  "Auditorium",
  "Bus Stop",
  "Department",
  "Other"
];

export const extractTags = (description) => {
  const text = description.toLowerCase();
  const tagMap = {
    "Electronics": ["phone", "laptop", "charger", "earphone", "tablet", "camera", "watch"],
    "ID Card / Documents": ["id", "card", "certificate", "document", "pass", "license"],
    "Keys": ["key", "keys", "keychain"],
    "Bag / Wallet": ["bag", "wallet", "purse", "backpack", "pouch"],
    "Clothing": ["shirt", "jacket", "cap", "hat", "uniform", "dress", "shoes"],
    "Books / Notes": ["book", "notes", "notebook", "textbook", "copy"],
    "Jewellery": ["ring", "chain", "bracelet", "earring", "necklace"],
    "Water Bottle": ["bottle", "water bottle", "flask"],
    "Stationery": ["pen", "pencil", "calculator", "ruler", "eraser"]
  };

  for (const [tag, keywords] of Object.entries(tagMap)) {
    if (keywords.some(kw => text.includes(kw))) return tag;
  }
  return "Other";
};