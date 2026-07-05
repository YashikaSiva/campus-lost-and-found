📌 Campus Lost & Found

A smart full-stack web application that helps students report, search, and claim lost and found items on campus — powered by an automatic match scoring engine.

🌐 **Live Demo:** [Click here to view](https://lost-and-foud.web.app)

Problem Statement 

Campus lost and found systems are broken — items are reported verbally with no searchable database, finders don't want to share contact publicly, anyone can falsely claim an item, and most items are never returned.

✅ Solution

A smart matching platform where lost and found reports are automatically scored against each other. Anonymous reporting removes friction. Admin-verified claims prevent fraud. Trust scores incentivize honest reporting.

✨ Features

 🔍 Smart Match Engine | Scores found items against lost reports — category (35%), location (25%), date (15%), color (10%), keywords (15%) |
 🔒 Anonymous Reporting | Finders report without revealing identity — contact only shared after admin verifies claim |
 🙋 Claim Verification | Admin approves claims and reveals finder contact to verified claimant only |
 ⭐ Trust Score System | Points earned for reporting and successful matches — unlocks badges |
 📋 Item Timeline | Tracks lifecycle: Reported → Matched → Claimed → Returned |
 🛡️ Admin Portal | Separate dark-themed dashboard for claims, items, and user management |
 📌 Notice Board UI | Warm cream palette, typewriter fonts, pinned cards — feels like a real notice board |
 🏷️ Smart Auto-Tagging | Auto-suggests category from description keywords |

 🛠️ Tech Stack

| Frontend | React 18 + Vite |
| Authentication | Firebase Auth (Email/Password) |
| Database | Cloud Firestore (NoSQL) |
| Image Storage | Cloudinary (free tier) |
| Hosting | Firebase Hosting |
| Styling | Custom CSS with CSS Variables |
| Notifications | React Hot Toast |
| Routing | React Router DOM v6 |

Project Structure
src/
├── components/
│   ├── Navbar.jsx
│   ├── AdminNavbar.jsx
│   ├── ItemCard.jsx
│   ├── MatchCard.jsx
│   └── StatusTimeline.jsx
├── pages/
│   ├── Home.jsx
│   ├── Login.jsx
│   ├── Signup.jsx
│   ├── ReportLost.jsx
│   ├── ReportFound.jsx
│   ├── Browse.jsx
│   ├── ItemDetail.jsx
│   ├── MyItems.jsx
│   ├── Admin.jsx
│   └── AdminLogin.jsx
├── firebase/
│   ├── config.js
│   └── auth.js
├── utils/
│   ├── matchEngine.js
│   ├── smartTags.js
│   ├── trustScore.js
│   └── uploadImage.js
├── context/
│   └── AuthContext.jsx
└── styles/
└── theme.css

Built with ❤️ for students, by a student.
