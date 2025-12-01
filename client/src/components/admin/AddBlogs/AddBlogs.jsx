// components/admin/AddBlogs/AddBlog.jsx
import React, { useEffect, useState } from 'react';
import './AddBlogs.css';
import { FaTrashAlt, FaPlus } from 'react-icons/fa';
import axios from 'axios';
import { toast } from 'react-toastify';

// ---- factories: always return fresh nested objects ----
const makeInitialSubheading = () => ({ heading: '', text: '' /* future: children: [] */ });

const makeInitialSection = () => ({
  heading: '',
  image: null,
  imagePreview: null,
  imagePosition: 'after',
  subheadings: [makeInitialSubheading()],
});

export default function AddBlog() {
  const [title, setTitle] = useState('');
  const [intro, setIntro] = useState('');
  const [conclusion, setConclusion] = useState('');

  const [mainImage, setMainImage] = useState(null);
  const [mainImagePreview, setMainImagePreview] = useState(null);

  const [sections, setSections] = useState([makeInitialSection()]);
  const [submitting, setSubmitting] = useState(false);

  // ------- helpers -------
  const revokeMainPreview = () => {
    if (mainImagePreview && mainImagePreview.startsWith('blob:')) {
      URL.revokeObjectURL(mainImagePreview);
    }
  };
  const revokeSectionPreview = (sec) => {
    if (sec?.imagePreview && String(sec.imagePreview).startsWith('blob:')) {
      URL.revokeObjectURL(sec.imagePreview);
    }
  };

  const resetForm = () => {
    revokeMainPreview();
    sections.forEach(revokeSectionPreview);

    setTitle('');
    setIntro('');
    setConclusion('');
    setMainImage(null);
    setMainImagePreview(null);
    setSections([makeInitialSection()]);
    setSubmitting(false);
  };

  useEffect(() => {
    return () => {
      revokeMainPreview();
      sections.forEach(revokeSectionPreview);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleMainImageChange = (e) => {
    const file = e.target.files?.[0] || null;
    revokeMainPreview();
    setMainImage(file);
    setMainImagePreview(file ? URL.createObjectURL(file) : null);
  };

  const handleSectionChange = (index, field, value) => {
    setSections((prev) => {
      const next = [...prev];
      next[index][field] = value;
      return next;
    });
  };

  const handleSubheadingChange = (sectionIndex, subIndex, field, value) => {
    setSections((prev) => {
      const next = [...prev];
      next[sectionIndex].subheadings[subIndex][field] = value;
      return next;
    });
  };

  const addSection = () => {
    setSections((prev) => [...prev, makeInitialSection()]);
  };

  const removeSection = (index) => {
    setSections((prev) => {
      if (prev.length === 1) {
        toast.warn('At least one section is required.');
        return prev;
      }
      const next = [...prev];
      revokeSectionPreview(next[index]);
      next.splice(index, 1);
      return next;
    });
  };

  const addSubheading = (sectionIndex) => {
    setSections((prev) => {
      const next = [...prev];
      next[sectionIndex].subheadings.push(makeInitialSubheading());
      return next;
    });
  };

  const removeSubheading = (sectionIndex, subIndex) => {
    setSections((prev) => {
      const next = [...prev];
      if ((next[sectionIndex].subheadings || []).length <= 1) return prev;
      next[sectionIndex].subheadings.splice(subIndex, 1);
      return next;
    });
  };

  const handleSectionImageChange = (index, file) => {
    setSections((prev) => {
      const next = [...prev];
      revokeSectionPreview(next[index]);
      next[index].image = file || null;
      next[index].imagePreview = file ? URL.createObjectURL(file) : null;
      return next;
    });
  };

  const makeExcerpt = (s, n = 160) => {
    const plain = String(s || '').replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
    if (plain.length <= n) return plain || '';
    const cut = plain.slice(0, n);
    const space = cut.lastIndexOf(' ');
    return (space > 40 ? cut.slice(0, space) : cut) + '…';
  };

  // ------- validation -------
  const validate = () => {
    if (!title.trim()) return 'Title required';
    if (!intro.trim()) return 'Intro paragraph required';
    if (!conclusion.trim()) return 'Conclusion required';

    for (let i = 0; i < sections.length; i++) {
      const s = sections[i];
      if (!s.heading?.trim()) return `Section ${i + 1}: heading required`;
      if (!s.image) return `Section ${i + 1}: image required`;
      const hasValidSub = (s.subheadings || []).some(
        (sh) => sh.heading?.trim() && sh.text?.trim()
      );
      if (!hasValidSub)
        return `Section ${i + 1}: at least one subheading with paragraph required`;
    }
    return null;
  };

  // ---- normalize subheadings as objects (no flattening) ----
  const normalizeSubheads = (subs = []) =>
    subs
      .filter((sh) => (sh.heading || sh.text)?.trim())
      .map((sh) => ({
        heading: (sh.heading || '').trim(),
        text: (sh.text || '').trim(),
        // future: imagePosition, image, children
      }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    const v = validate();
    if (v) {
      toast.error(v);
      return;
    }

    const normalizedSections = sections.map((sec) => ({
      heading: sec.heading || '',
      imagePosition: sec.imagePosition || 'after',
      subheadings: normalizeSubheads(sec.subheadings || []),
      // image file(s) appended separately below
    }));

    const fd = new FormData();
    fd.append('title', title);
    fd.append('description', intro || '');
    fd.append('excerpt', makeExcerpt(intro || title));
    fd.append('conclusion', conclusion || '');
    fd.append('sections', JSON.stringify(normalizedSections));

    if (mainImage) fd.append('mainImage', mainImage);
    sections.forEach((sec) => {
      if (sec.image) fd.append('sectionImages', sec.image);
    });

    try {
      setSubmitting(true);
      await axios.post('http://localhost:8080/api/blogs', fd, {
        withCredentials: false,
      });
      toast.success('Blog submitted successfully!');
      resetForm();
    } catch (err) {
      console.error(err?.response?.data || err.message);
      toast.error(err?.response?.data?.message || 'Failed to submit blog!');
      setSubmitting(false);
    }
  };

  return (
    <div className="add-blog-container">
      <h1>Add New Blog</h1>
      <form onSubmit={handleSubmit}>
        {/* Title (h1) */}
        <label>Title (h1)</label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
          placeholder="Amazing Post Title"
          onFocus={(e) => e.target.select()}
        />

        {/* Main Image */}
        <label>Main Image</label>
        <input type="file" accept="image/*" onChange={handleMainImageChange} />
        {mainImagePreview && (
          <img src={mainImagePreview} alt="Main Preview" className="image-preview" />
        )}

        {/* Intro Paragraph */}
        <label>Intro Paragraph</label>
        <textarea
          rows={3}
          value={intro}
          onChange={(e) => setIntro(e.target.value)}
          placeholder="Write an introductory paragraph here..."
          onFocus={(e) => e.target.select()}
        />

        {/* Sections */}
        {sections.map((section, index) => (
          <div key={index} className="section">
            <h3>Section {index + 1}</h3>

            <label>Section Heading</label>
            <input
              type="text"
              value={section.heading}
              onChange={(e) => handleSectionChange(index, 'heading', e.target.value)}
              placeholder="Section title"
              onFocus={(e) => e.target.select()}
            />

            <label>Section Image</label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => handleSectionImageChange(index, e.target.files?.[0] || null)}
            />
            {section.imagePreview && (
              <img
                src={section.imagePreview}
                alt={`Section ${index + 1}`}
                className="image-preview"
              />
            )}

            <label>Image Position</label>
            <select
              value={section.imagePosition}
              onChange={(e) => handleSectionChange(index, 'imagePosition', e.target.value)}
            >
              <option value="before">Before</option>
              <option value="after">After</option>
              {/* left/right ready on backend */}
            </select>

            <div className="subheadings">
              {section.subheadings.map((sub, subIndex) => (
                <div key={subIndex} className="subheading">
                  <label>Subheading (H3)</label>
                  <input
                    type="text"
                    value={sub.heading}
                    onChange={(e) =>
                      handleSubheadingChange(index, subIndex, 'heading', e.target.value)
                    }
                    placeholder="Subheading Title"
                    onFocus={(e) => e.target.select()}
                  />

                  <label>Paragraph</label>
                  <textarea
                    rows={3}
                    value={sub.text}
                    onChange={(e) =>
                      handleSubheadingChange(index, subIndex, 'text', e.target.value)
                    }
                    placeholder="Paragraph text here..."
                    onFocus={(e) => e.target.select()}
                  />

                  {section.subheadings.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeSubheading(index, subIndex)}
                      className="icon-btn"
                      title="Remove subheading"
                    >
                      <FaTrashAlt />
                    </button>
                  )}
                </div>
              ))}

              <button
                type="button"
                onClick={() => addSubheading(index)}
                className="add-subheading"
              >
                <FaPlus /> Add Subheading
              </button>
            </div>

            {sections.length > 1 && (
              <button
                type="button"
                onClick={() => removeSection(index)}
                className="remove-section"
              >
                <FaTrashAlt /> Remove Section
              </button>
            )}
          </div>
        ))}

        <button type="button" onClick={addSection} className="add-section">
          <FaPlus /> Add Section
        </button>

        {/* Conclusion (required) */}
        <h3>Conclusion</h3>
        <textarea
          rows={3}
          value={conclusion}
          onChange={(e) => setConclusion(e.target.value)}
          placeholder="Write your final thoughts or summary here..."
          onFocus={(e) => e.target.select()}
        />

        <button type="submit" className="submit-btn" disabled={submitting}>
          {submitting ? 'Submitting…' : 'Submit Blog'}
        </button>
      </form>
    </div>
  );
}
