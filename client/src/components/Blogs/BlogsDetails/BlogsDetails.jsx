import React, { useEffect, useMemo, useRef, useState } from "react";
import { useParams, useLocation, Link } from "react-router-dom";
import { fetchBlogBySlug, fetchBlogById } from "../BlogSection/blogApi";
import {
  getMainImage,
  getSectionImage,
  safeHtml,
  formatDate,
  estimateMinutes,
} from "../BlogSection/blogUtils";
import "./BlogsDetails.css";

/** ---- helpers: resolve various possible image shapes ---- */
function resolveImage(anyObj) {
  if (!anyObj) return null;
  if (typeof anyObj === "string") return anyObj;
  if (anyObj?.url) return anyObj.url;
  if (anyObj?.src) return anyObj.src;
  if (anyObj?.path) return anyObj.path;
  if (anyObj?.imageUrl) return anyObj.imageUrl;
  if (anyObj?.imagePath) return anyObj.imagePath;
  if (anyObj?.image?.url) return anyObj.image.url;
  if (anyObj?.image?.src) return anyObj.image.src;
  if (anyObj?.image?.path) return anyObj.image.path;
  return null;
}

/** ---- normalize server blog -> FE-safe shape ---- */
function normalizeBlog(raw) {
  if (!raw) return null;

  const intro = raw.intro || raw.description || "";
  const conclusion = raw.conclusion || raw.outro || raw.ending || "";

  const sections = Array.isArray(raw.sections)
    ? raw.sections.map((s) => {
        const pos = String(s?.imagePosition || s?.position || "after").toLowerCase();

        const imgFromHelper = getSectionImage(s);
        const imgResolved =
          imgFromHelper ||
          resolveImage(s?.image) ||
          resolveImage(s?.media) ||
          resolveImage(s?.imageUrl) ||
          resolveImage(s?.imagePath) ||
          null;

        // subheadings can be strings or objects -> normalize to objects {title, text, imageResolved}
        const subs = Array.isArray(s?.subheadings)
          ? s.subheadings.map((sh) => {
              if (typeof sh === "string") {
                return { title: sh, text: "", imageResolved: null };
              }
              const subImg =
                getSectionImage(sh) ||
                resolveImage(sh?.image) ||
                resolveImage(sh?.media) ||
                resolveImage(sh?.imageUrl) ||
                resolveImage(sh?.imagePath) ||
                null;

              return {
                title: sh?.title || sh?.heading || "",
                text: sh?.text || "",
                imageResolved: subImg,
              };
            })
          : [];

        return {
          heading: s?.heading || "",
          text: s?.text || "",
          imageResolved: imgResolved,
          imagePosition:
            pos === "before" || pos === "left" || pos === "after" || pos === "right"
              ? pos
              : "after",
          subheadings: subs,
        };
      })
    : [];

  return {
    ...raw,
    intro,
    conclusion,
    sections,
  };
}

export default function BlogDetail() {
  const { slug } = useParams();
  const { search } = useLocation();
  const id = useMemo(() => new URLSearchParams(search).get("id"), [search]);

  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const abortRef = useRef(null);

  useEffect(() => {
    abortRef.current?.abort();
    const ctl = new AbortController();
    abortRef.current = ctl;
    (async () => {
      try {
        setLoading(true);
        const data = id
          ? await fetchBlogById(id, { signal: ctl.signal })
          : await fetchBlogBySlug(slug, { signal: ctl.signal });
        const normalized = normalizeBlog(data);
        setBlog(normalized);
        if (normalized?.title) document.title = `${normalized.title} — Blog`;
      } catch (e) {
        if (e.name !== "AbortError") setErr("Could not load the blog.");
      } finally {
        setLoading(false);
      }
    })();
    return () => ctl.abort();
  }, [slug, id]);

  if (loading) {
    return (
      <div className="bd-wrap">
        <div className="bd-skel-hero" />
        <div className="bd-container bd-grid">
          <div className="bd-skel-card" />
          <div className="bd-skel-side" />
        </div>
      </div>
    );
  }

  if (err || !blog) {
    return (
      <div className="bd-wrap bd-error-wrap">
        <div className="bd-container">
          <p className="bd-error">{err || "Blog not found."}</p>
          <Link className="bd-btn" to="/Blogs">
            ← Back to blogs
          </Link>
        </div>
      </div>
    );
  }

  const hero = getMainImage(blog) || resolveImage(blog.mainImage);
  const createdPretty = blog.createdAt ? formatDate(blog.createdAt) : "";
  const readMins = estimateMinutes(blog, 190);
  const sections = Array.isArray(blog.sections) ? blog.sections : [];

  /** ---------- TOC: nested (Section → Subheadings) ---------- */
  const toc = [
    ...(blog.intro ? [{ id: "intro", label: "Introduction" }] : []),
    ...sections.map((s, i) => ({
      id: `sec-${i}`,
      label: s?.heading || `Section ${i + 1}`,
      subs: (Array.isArray(s?.subheadings) ? s.subheadings : []).map((sh, k) => ({
        id: `sec-${i}-sub-${k}`,
        label: sh?.title || `Subheading ${k + 1}`,
      })),
    })),
    ...(blog.conclusion ? [{ id: "conclusion", label: "Conclusion" }] : []),
  ];

  /** ---------- Sidebar thumbnails ---------- */
  const sideImages = sections.flatMap((s, i) => {
    const arr = [];
    const secImg = s.imageResolved || getSectionImage(s);
    if (secImg) arr.push({ href: `#sec-${i}`, src: secImg, label: s?.heading || `Section ${i + 1}` });

    const subs = Array.isArray(s?.subheadings) ? s.subheadings : [];
    subs.forEach((sh, k) => {
      const subImg = sh.imageResolved || getSectionImage(sh);
      if (subImg) {
        arr.push({
          href: `#sec-${i}-sub-${k}`,
          src: subImg,
          label: (sh?.title || `Subheading ${k + 1}`) + " ↳",
        });
      }
    });
    return arr;
  });

  return (
    <article className="bd-wrap">
      {/* HERO (height controlled in CSS you updated) */}
      <header className="bd-hero" style={{ backgroundImage: hero ? `url(${hero})` : "none" }}>
        <div className="bd-hero-inner bd-container">
          <h1 className="bd-title">{blog.title}</h1>
        </div>
      </header>

      <div className="bd-container bd-grid">
        {/* LEFT: CONTENT */}
        <main className="bd-main">
          {blog.intro && (
            <section id="intro" className="bd-section bd-card">
              <h2 className="bd-h2">Introduction</h2>
              <div className="bd-rich" dangerouslySetInnerHTML={{ __html: safeHtml(blog.intro) }} />
            </section>
          )}

          {sections.map((s, i) => (
            <SectionBlock key={i} section={s} anchorId={`sec-${i}`} />
          ))}

          {blog.conclusion && (
            <section id="conclusion" className="bd-section bd-card">
              <h2 className="bd-h2">Conclusion</h2>
              <div className="bd-rich" dangerouslySetInnerHTML={{ __html: safeHtml(blog.conclusion) }} />
            </section>
          )}
        </main>

        {/* RIGHT: SIDEBAR */}
        <aside className="bd-side">
          <div className="bd-card bd-stats">
            <div className="bd-chip" title="Likes">
              <span>❤</span>
              {blog.likes ?? "24.3k"}
            </div>
            <div className="bd-chip" title="Views">
              <span>👁</span>
              {blog.views ?? "50k"}
            </div>
            <div className="bd-chip" title="Comments">
              <span>💬</span>
              {blog.comments ?? "206"}
            </div>
          </div>

          <div className="bd-card bd-meta">
            <dl>
              <dt>Publication Date</dt>
              <dd>{createdPretty || "—"}</dd>

              <dt>Category</dt>
              <dd>{blog.category || "Blog"}</dd>

              <dt>Reading Time</dt>
              <dd>{readMins} min</dd>

              <dt>Author</dt>
              <dd>{blog.author || "DevHive"}</dd>
            </dl>
          </div>

          {sideImages.length > 0 && (
            <div className="bd-card">
              <h3 className="bd-th-title">Image Preview</h3>
              <div className="bd-thumbs">
                {sideImages.map((it, idx) => (
                  <div key={idx} className="bd-thumb-item">
                    <img src={it.src} alt={it.label} loading="lazy" />
                    <a href={it.href}>{it.label}</a>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TOC */}
          <nav className="bd-card bd-toc">
            <h3>Table of Contents</h3>
            <ul className="bd-toc-root">
              {toc.map((node) => (
                <li key={node.id}>
                  <a href={`#${node.id}`}>{node.label}</a>
                  {Array.isArray(node.subs) && node.subs.length > 0 && (
                    <ul className="bd-toc-sub">
                      {node.subs.map((sn) => (
                        <li key={sn.id}>
                          <a href={`#${sn.id}`}>{sn.label}</a>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            </ul>
          </nav>
        </aside>
      </div>

      <footer className="bd-container bd-footer">
        <Link className="bd-btn" to="/Blogs">
          ← Back to blogs
        </Link>
      </footer>
    </article>
  );
}

/** ===== Section with subheadings + description fallback ===== */
function SectionBlock({ section, anchorId }) {
  const heading = section?.heading || "";
  const html = section?.text ? safeHtml(section.text) : "";

  // Fallback: if subheading.text is empty, map paragraphs from section.text by index
  const paraList =
    Array.isArray(section?.subheadings) && section?.text
      ? String(section.text).split(/\n\s*\n+/) // split by blank lines
      : [];

  const img = section?.imageResolved || getSectionImage(section);
  const pos = String(section?.imagePosition || "after").toLowerCase();
  const subs = Array.isArray(section?.subheadings) ? section.subheadings : [];

  const Figure = img ? (
    <figure className="bd-figure">
      <img src={img} alt={heading || "Section image"} loading="lazy" />
    </figure>
  ) : null;

  return (
    <section id={anchorId} className="bd-section bd-card">
      {heading && <h2 className="bd-h2">{heading}</h2>}

      {(pos === "before" || pos === "left") && Figure}

      {/* Section main body (optional) */}
      {html && <div className="bd-rich" dangerouslySetInnerHTML={{ __html: html }} />}

      {(pos === "after" || pos === "right") && Figure}

      {/* Subheadings + descriptions */}
      {subs.map((sh, idx) => {
        const subId = `${anchorId}-sub-${idx}`;
        const title = sh?.title || `Subheading ${idx + 1}`;

        // if sh.text missing, use paraList[idx]
        const subText = sh?.text?.trim() ? sh.text : (paraList[idx] || "");
        const bodyHtml = subText ? safeHtml(subText) : "";

        const subImg = sh?.imageResolved || getSectionImage(sh);

        return (
          <div id={subId} key={idx} className="bd-sub-block">
            {title && <h3 className="bd-h3">{title}</h3>}
            {bodyHtml && <div className="bd-rich" dangerouslySetInnerHTML={{ __html: bodyHtml }} />}
            {subImg && (
              <figure className="bd-sub-figure">
                <img src={subImg} alt={title} loading="lazy" />
              </figure>
            )}
          </div>
        );
      })}
    </section>
  );
}
