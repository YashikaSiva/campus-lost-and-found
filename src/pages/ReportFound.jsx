import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { db, storage } from "../firebase/config";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { uploadImage } from "../utils/uploadImage";
import { useAuth } from "../context/AuthContext";
import { CATEGORIES, LOCATIONS, extractTags } from "../utils/smartTags";
import toast from "react-hot-toast";

export default function ReportFound() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "",
    location: "",
    date: "",
    color: "",
    contact: ""
  });
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [suggestedTag, setSuggestedTag] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));

    if (name === "description") {
      const tag = extractTags(value);
      setSuggestedTag(tag);
      if (tag !== "Other") {
        setForm(prev => ({ ...prev, category: tag }));
      }
    }
  };

  const handleImage = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImage(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) { toast.error("Please login first"); return; }
    if (!form.title || !form.category || !form.location || !form.date) {
      toast.error("Please fill all required fields");
      return;
    }

    setLoading(true);
    try {
      let imageUrl = null;

      if (image) {
      try {
       imageUrl = await uploadImage(image);
      } catch (uploadErr) {
      console.error("Image upload failed:", uploadErr);
      toast.error("Image upload failed — submitting without image");
      imageUrl = null;
     }
    }
      await addDoc(collection(db, "foundItems"), {
        title: form.title,
        description: form.description,
        category: form.category,
        location: form.location,
        date: form.date,
        color: form.color,
        imageUrl,
        type: "found",
        status: "available",  // available → claimed → returned

        // Auth info
        reportedBy: user.uid,

        // Anonymous handling
        isAnonymous,
        reporterName: isAnonymous ? "Anonymous" : user.displayName,
        finderContact: isAnonymous ? null : form.contact,
        contactRevealed: false,
        revealedTo: null,

        createdAt: serverTimestamp()
      });

      toast.success(
        isAnonymous
          ? "Found item reported anonymously! 🔒 Your identity is protected."
          : "Found item reported! Thank you for helping 🙌"
      );
      navigate("/my-items");
    } catch (err) {
      toast.error("Something went wrong. Try again.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="form-page">
        <div className="form-card">
          <h2>Please login to report a found item</h2>
        </div>
      </div>
    );
  }

  return (
    <div className="form-page">
      <div className="form-card">
        <div className="form-header found">
          <span className="form-badge found-badge">FOUND</span>
          <h2>Report a Found Item</h2>
          <p>Help someone get their item back</p>
        </div>

        <form onSubmit={handleSubmit} className="report-form">

          {/* Anonymous Toggle — the unique feature */}
          <div className="anonymous-toggle">
            <div className="anonymous-info">
              <span className="anonymous-icon">🔒</span>
              <div>
                <strong>Report Anonymously</strong>
                <p>Your name and contact stay hidden. Revealed only after admin verifies the claim.</p>
              </div>
            </div>
            <label className="toggle-switch">
              <input
                type="checkbox"
                checked={isAnonymous}
                onChange={(e) => setIsAnonymous(e.target.checked)}
              />
              <span className="toggle-slider"></span>
            </label>
          </div>

          {isAnonymous && (
            <div className="anonymous-notice">
              🔒 You are reporting anonymously. Your identity is protected until verified claim.
            </div>
          )}

          {/* Title */}
          <div className="form-group">
            <label>Item Name *</label>
            <input
              type="text"
              name="title"
              placeholder="e.g. Black wallet, Bunch of keys"
              value={form.title}
              onChange={handleChange}
            />
          </div>

          {/* Description */}
          <div className="form-group">
            <label>Description</label>
            <textarea
              name="description"
              placeholder="Describe the item — any labels, marks, contents..."
              value={form.description}
              onChange={handleChange}
              rows={3}
            />
            {suggestedTag && suggestedTag !== "Other" && (
              <span className="tag-suggestion">
                🏷️ Auto-tagged as: <strong>{suggestedTag}</strong>
              </span>
            )}
          </div>

          {/* Category */}
          <div className="form-group">
            <label>Category *</label>
            <select name="category" value={form.category} onChange={handleChange}>
              <option value="">Select category</option>
              {CATEGORIES.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          {/* Location & Date */}
          <div className="form-row">
            <div className="form-group">
              <label>Found Location *</label>
              <select name="location" value={form.location} onChange={handleChange}>
                <option value="">Select location</option>
                {LOCATIONS.map(loc => (
                  <option key={loc} value={loc}>{loc}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Date Found *</label>
              <input
                type="date"
                name="date"
                value={form.date}
                onChange={handleChange}
                max={new Date().toISOString().split("T")[0]}
              />
            </div>
          </div>

          {/* Color */}
          <div className="form-group">
            <label>Primary Color</label>
            <input
              type="text"
              name="color"
              placeholder="e.g. Black, Red, Blue"
              value={form.color}
              onChange={handleChange}
            />
          </div>

          {/* Contact — always collected, just hidden from public if anonymous */}
<div className="form-group">
  <label>
    Your Contact Number
    {isAnonymous && (
      <span style={{ color: "#3D7A5C", fontSize: "0.82rem", marginLeft: "0.5rem" }}>
        (kept private — only revealed after admin verifies claim)
      </span>
    )}
  </label>
  <input
    type="text"
    name="contact"
    placeholder="So the verified owner can reach you"
    value={form.contact}
    onChange={handleChange}
  />
</div>
          {/* Image */}
          <div className="form-group">
            <label>Upload Photo (optional but recommended)</label>
            <input type="file" accept="image/*" onChange={handleImage} />
            {imagePreview && (
              <img src={imagePreview} alt="preview" className="image-preview" />
            )}
          </div>

          <button type="submit" className="btn-primary btn-found" disabled={loading}>
            {loading ? "Submitting..." : "📌 Report Found Item"}
          </button>
        </form>
      </div>
    </div>
  );
}