// components/admin/AddBlogs/EditBlogs.jsx
import React, { useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";
import { useParams, Link } from "react-router-dom";
import { toast } from "react-toastify";

export default function Editblogs() {
  const { id } = useParams(); // /admin/edit-blogs/:id

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState("");
  const [blog, setBlog] = useState(null);

  // editable fields
  const [title, setTitle] = useState("");
  const [intro, setIntro] = useState("");
  const [conclusion, setConclusion] = useState("");

  // main image change
  const [mainImageFile, setMainImageFile] = useState(null);
  const [mainImagePreview, setMainImagePreview] = useState(null);

  // sections (with per-section image replacement + preview)
  const [sections, setSections] = useState([]);

  // keep track of all blob: previews to revoke on unmount
  const blobURLsRef = useRef(new Set());

  const addBlobURL = (url) => {
    if (url?.startsWith("blob:")) blobURLsRef.current.add(url);
  };

  const revokeAllBlobURLs = () => {
    for (const u of blobURLsRef.current) {
      try { URL.revokeObjectURL(u); } catch {}
    }
    blobURLsRef.current.clear();
  };

  useEffect(() => {
    let alive = true;

    (async () => {
      try {
        setLoading(true);
        setErr("");
        const { data } = await axios.get(`http://localhost:8080/api/blogs/${id}`);
        if (!alive) return;

        setBlog(data);
        setTitle(data?.title || "");
        setIntro(data?.description || data?.intro || "");
        setConclusion(data?.conclusion || "");

        // prime sections state for editing
        const safeSections = Array.isArray(data?.sections)
          ? data.sections.map((s) => ({
              heading: s.heading || "",
              image: s.image || "",               // server path/relative
              imageUrl: s.imageUrl || s.image || "", // absolute for preview
              imageFile: null,                    // if replaced
              imagePreview: null,                 // local preview
              imagePosition: s.imagePosition || "after",
              subheadings: Array.isArray(s.subheadings)
                ? s.subheadings.map((sh) => ({
                    heading: sh.heading || "",
                    text: sh.text || "",
                  }))
                : [],
              text: s.text || "",
            }))
          : [];

        setSections(safeSections);
        setMainImagePreview(data?.mainImageUrl || data?.mainImage || null);
      } catch (e) {
        console.error(e);
        setErr("Could not load this blog.");
      } finally {
        setLoading(false);
      }
    })();

    return () => {
      alive = false;
      revokeAllBlobURLs();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleMainImageChange = (e) => {
    const file = e.target.files?.[0] || null;
    if (mainImagePreview?.startsWith("blob:")) {
      try { URL.revokeObjectURL(mainImagePreview); } catch {}
      blobURLsRef.current.delete(mainImagePreview);
    }
    setMainImageFile(file);
    if (file) {
      const url = URL.createObjectURL(file);
      addBlobURL(url);
      setMainImagePreview(url);
    } else {
      setMainImagePreview(blog?.mainImageUrl || blog?.mainImage || null);
    }
  };

  const handleSectionField = (idx, field, value) => {
    setSections((prev) => {
      const next = prev.map((s, i) => (i === idx ? { ...s, [field]: value } : s));
      return next;
    });
  };

  const handleSubheadingField = (secIdx, subIdx, field, value) => {
    setSections((prev) => {
      const next = [...prev];
      const sec = { ...next[secIdx] };
      const subs = sec.subheadings.map((sh, j) =>
        j === subIdx ? { ...sh, [field]: value } : sh
      );
      sec.subheadings = subs;
      next[secIdx] = sec;
      return next;
    });
  };

  const addSubheading = (secIdx) => {
    setSections((prev) => {
      const next = [...prev];
      const sec = { ...next[secIdx] };
      sec.subheadings = [...sec.subheadings, { heading: "", text: "" }];
      next[secIdx] = sec;
      return next;
    });
  };

  const removeSubheading = (secIdx, subIdx) => {
    setSections((prev) => {
      const next = [...prev];
      const sec = { ...next[secIdx] };
      if (sec.subheadings.length <= 1) return prev;
      sec.subheadings = sec.subheadings.filter((_, i) => i !== subIdx);
      next[secIdx] = sec;
      return next;
    });
  };

  const handleSectionImageChange = (idx, file) => {
    setSections((prev) => {
      const next = [...prev];
      const sec = { ...next[idx] };

      if (sec.imagePreview?.startsWith("blob:")) {
        try { URL.revokeObjectURL(sec.imagePreview); } catch {}
        blobURLsRef.current.delete(sec.imagePreview);
      }

      if (file) {
        const url = URL.createObjectURL(file);
        addBlobURL(url);
        sec.imageFile = file;
        sec.imagePreview = url;
      } else {
        sec.imageFile = null;
        sec.imagePreview = null;
      }

      next[idx] = sec;
      return next;
    });
  };

  const normalizeSubheads = (subs = []) =>
    subs
      .filter((sh) => (sh.heading || sh.text)?.trim())
      .map((sh) => ({
        heading: (sh.heading || "").trim(),
        text: (sh.text || "").trim(),
      }));

  // Build a mapping for sectionImages that preserves original indices
  // This requires a small change on the server to read pairs of (index, file).
  // We’ll send arrays "sectionImagesIndex[]" and "sectionImages[]" in the same order.
  const sectionImagesPayload = useMemo(() => {
    const pairs = [];
    sections.forEach((s, i) => {
      if (s.imageFile) pairs.push({ index: i, file: s.imageFile });
    });
    return pairs;
  }, [sections]);

  const handleSave = async (e) => {
    e.preventDefault();

    if (!title.trim()) {
      toast.error("Title is required");
      return;
    }

    try {
      setSaving(true);

      const fd = new FormData();
      fd.append("title", title);
      fd.append("description", intro || "");
      fd.append("conclusion", conclusion || "");

      // sections JSON: keep existing image path if no new file chosen
      const outgoingSections = sections.map((s) => ({
        heading: s.heading || "",
        image: s.image || "", // server keeps if no new file supplied for this index
        imagePosition: s.imagePosition || "after",
        subheadings: normalizeSubheads(s.subheadings),
        text: s.text || "",
      }));
      fd.append("sections", JSON.stringify(outgoingSections));

      // append mainImage only if user selected a new one
      if (mainImageFile) {
        fd.append("mainImage", mainImageFile);
      }

      // SAFER index mapping for section images (requires server support):
      // for (let p of sectionImagesPayload) {
      //   fd.append("sectionImagesIndex", String(p.index));
      //   fd.append("sectionImages", p.file);
      // }
      //
      // If your existing controller *already* maps by order and treats missing files as "keep",
      // you can keep the simpler version below. Otherwise, adopt the index+file pair above and
      // update the backend accordingly.

      sections.forEach((s) => {
        if (s.imageFile) fd.append("sectionImages", s.imageFile);
      });

      await axios.put(`http://localhost:8080/api/blogs/${id}`, fd, {
        withCredentials: false,
      });

      toast.success("Saved!");
    } catch (e) {
      console.error(e?.response?.data || e.message);
      toast.error(e?.response?.data?.message || "Save failed");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div style={{ padding: 16 }}>Loading…</div>;

  if (err) {
    return (
      <div style={{ padding: 16 }}>
        <p style={{ color: "crimson" }}>{err}</p>
        <Link to="/admin/allblogs">← Back</Link>
      </div>
    );
  }

  if (!blog) {
    return (
      <div style={{ padding: 16 }}>
        <p style={{ color: "crimson" }}>Blog not found.</p>
        <Link to="/admin/allblogs">← Back</Link>
      </div>
    );
  }

  return (
    <div className="add-blog-container" style={{ padding: 16 }}>
      <h1 style={{ marginBottom: 4 }}>Edit Blog</h1>
      <div style={{ marginBottom: 12 }}>
        <small style={{ opacity: 0.8 }}>ID: {blog._id}</small>
      </div>

      <form onSubmit={handleSave}>
        <label>Title <span style={{ color: "crimson" }}>*</span></label>
        <input
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Title"
        />

        <label>Intro</label>
        <textarea
          rows={3}
          value={intro}
          onChange={(e) => setIntro(e.target.value)}
          placeholder="Short introduction / description"
        />

        <label>Conclusion</label>
        <textarea
          rows={3}
          value={conclusion}
          onChange={(e) => setConclusion(e.target.value)}
          placeholder="Wrap-up / takeaway"
        />

        {/* Main Image */}
        <div style={{ marginTop: 12 }}>
          <label>Replace Main Image</label>
          <input type="file" accept="image/*" onChange={handleMainImageChange} />
          {mainImagePreview && (
            <div style={{ marginTop: 8 }}>
              <img
                src={mainImagePreview}
                alt="Main Preview"
                style={{ maxWidth: 300, height: "auto", borderRadius: 8 }}
              />
            </div>
          )}
        </div>

        {/* Sections */}
        <div style={{ margin: "12px 0", fontSize: 14 }}>
          Sections: <b>{Array.isArray(sections) ? sections.length : 0}</b>
        </div>

        {sections.map((s, i) => (
          <div
            key={i}
            style={{ border: "1px solid #eee", padding: 12, borderRadius: 10, marginBottom: 12 }}
          >
            <h3 style={{ marginTop: 0 }}>Section {i + 1}</h3>

            <label>Section Heading</label>
            <input
              value={s.heading}
              onChange={(e) => handleSectionField(i, "heading", e.target.value)}
              placeholder="Section heading"
            />

            <label>Image Position</label>
            <select
              value={s.imagePosition}
              onChange={(e) => handleSectionField(i, "imagePosition", e.target.value)}
            >
              <option value="before">Before</option>
              <option value="after">After</option>
              <option value="left">Left</option>
              <option value="right">Right</option>
            </select>

            {/* Replace Section Image */}
            <div style={{ marginTop: 8 }}>
              <label>Replace Section Image</label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => handleSectionImageChange(i, e.target.files?.[0] || null)}
              />
              <div style={{ display: "flex", gap: 12, marginTop: 8, alignItems: "center" }}>
                {s.imagePreview ? (
                  <img
                    src={s.imagePreview}
                    alt={`Section ${i + 1} New`}
                    style={{ maxWidth: 180, borderRadius: 8 }}
                  />
                ) : s.imageUrl ? (
                  <img
                    src={s.imageUrl}
                    alt={`Section ${i + 1}`}
                    style={{ maxWidth: 180, borderRadius: 8 }}
                  />
                ) : null}
                {s.image && !s.imagePreview && (
                  <small style={{ opacity: 0.75, wordBreak: "break-all" }}>
                    Current: {s.image}
                  </small>
                )}
              </div>
            </div>

            {/* Subheadings */}
            <div style={{ marginTop: 10 }}>
              <b>Subheadings</b>
              {s.subheadings.map((sh, j) => (
                <div key={j} style={{ marginTop: 8, padding: 8, background: "#fafafa", borderRadius: 8 }}>
                  <label>Subheading (H3)</label>
                  <input
                    value={sh.heading}
                    onChange={(e) => handleSubheadingField(i, j, "heading", e.target.value)}
                    placeholder="Subheading title"
                  />
                  <label style={{ marginTop: 6 }}>Paragraph</label>
                  <textarea
                    rows={3}
                    value={sh.text}
                    onChange={(e) => handleSubheadingField(i, j, "text", e.target.value)}
                    placeholder="Paragraph text"
                  />
                  {s.subheadings.length > 1 && (
                    <button type="button" onClick={() => removeSubheading(i, j)} style={{ marginTop: 6 }}>
                      Remove
                    </button>
                  )}
                </div>
              ))}
              <button type="button" onClick={() => addSubheading(i)} style={{ marginTop: 8 }}>
                + Add Subheading
              </button>
            </div>
          </div>
        ))}

        <button type="submit" className="submit-btn" disabled={saving}>
          {saving ? "Saving…" : "Save"}
        </button>
        <Link to="/admin/allblogs" style={{ marginLeft: 12 }} className="bd-btn">
          ← Back
        </Link>
      </form>
    </div>
  );
}
