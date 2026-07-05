import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../firebase/config";
import { useAuth } from "../context/AuthContext";
import { CATEGORIES, LOCATIONS, extractTags } from "../utils/smartTags";
import toast from "react-hot-toast";
import { uploadImage } from "../utils/uploadImage";

export default function ReportLost() {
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
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [suggestedTag, setSuggestedTag] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));

    // Auto-suggest category from description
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

      // Upload image if provided
      if (image) {
     try {
        imageUrl = await uploadImage(image);
     } catch (uploadErr) {
        console.error("Image upload failed:", uploadErr);
        toast.error("Image upload failed — submitting without image");
        imageUrl = null;
    }
   }

      await addDoc(collection(db, "lostItems"), {
        title: form.title,
        description: form.description,
        category: form.category,
        location: form.location,
        date: form.date,
        color: form.color,
        contact: form.contact,
        imageUrl,
        reportedBy: user.uid,
        reporterName: user.displayName,
        status: "searching",   // searching → matched → claimed → returned
        type: "lost",
        createdAt: serverTimestamp()
      });

      toast.success("Lost item reported! We'll look for matches 🔍");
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
          <h2>Please login to report a lost item</h2>
        </div>
      </div>
    );
  }

  return (
    <div className="form-page">
      <div className="form-card">
        <div className="form-header lost">
          <span className="form-badge lost-badge">LOST</span>
          <h2>Report a Lost Item</h2>
          <p>Fill in the details and we'll scan for possible matches</p>
        </div>

        <form onSubmit={handleSubmit} className="report-form">
          {/* Title */}
          <div className="form-group">
            <label>Item Name *</label>
            <input
              type="text"
              name="title"
              placeholder="e.g. Blue water bottle, Student ID card"
              value={form.title}
              onChange={handleChange}
            />
          </div>

          {/* Description */}
          <div className="form-group">
            <label>Description</label>
            <textarea
              name="description"
              placeholder="Describe your item in detail — color, brand, any marks..."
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

          {/* Two columns — location & date */}
          <div className="form-row">
            <div className="form-group">
              <label>Last Seen Location *</label>
              <select name="location" value={form.location} onChange={handleChange}>
                <option value="">Select location</option>
                {LOCATIONS.map(loc => (
                  <option key={loc} value={loc}>{loc}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Date Lost *</label>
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

          {/* Contact */}
          <div className="form-group">
            <label>Your Contact Number</label>
            <input
              type="text"
              name="contact"
              placeholder="So the finder can reach you"
              value={form.contact}
              onChange={handleChange}
            />
          </div>

          {/* Image Upload */}
          <div className="form-group">
            <label>Upload Photo (optional)</label>
            <input type="file" accept="image/*" onChange={handleImage} />
            {imagePreview && (
              <img src={imagePreview} alt="preview" className="image-preview" />
            )}
          </div>

          <button type="submit" className="btn-primary btn-lost" disabled={loading}>
            {loading ? "Submitting..." : "📌 Report Lost Item"}
          </button>
        </form>
      </div>
    </div>
  );
}