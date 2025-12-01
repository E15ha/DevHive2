import React, { useState, useMemo } from "react";
import { makeExcerpt, buildImgUrl, slugify, formatDate } from "./blogUtils";
// import { Link } from "react-router-dom";

const ArrowIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" style={{ marginLeft: 6 }}>
    <path d="M13 5l7 7-7 7M5 12h14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export default function BlogCard({ blog }) {
  const [imgError, setImgError] = useState(false);

  const title = blog.title || "Untitled";
  const img = blog.mainImageUrl || buildImgUrl(blog.mainImage);
  const excerpt = blog.excerpt || blog.description || makeExcerpt(blog);
  const author = blog.author || "DevHive";

  const createdISO = blog.createdAt ? new Date(blog.createdAt).toISOString() : null;
  const createdPretty = blog.createdAt ? formatDate(blog.createdAt) : null;

  const link = useMemo(() => {
    if (blog.slug) return `/blog/${blog.slug}`;
    const idQ = blog._id ? `?id=${blog._id}` : "";
    return `/blog/${slugify(title)}${idQ}`;
  }, [blog.slug, blog._id, title]);

  const ImgEl = img && !imgError ? (
    <img
      src={img}
      alt={`${title} — cover image`}
      loading="lazy"
      decoding="async"
      onError={() => setImgError(true)}
    />
  ) : (
    <div className="dv-img-fallback" aria-label="image unavailable">DevHive</div>
  );

  return (
    <article className="dv-card">
      <div className="dv-thumb">
        {ImgEl}
        {/* tag pill removed */}
      </div>

      <div className="dv-body">
        <h3 className="dv-title">{title}</h3>
        <p className="dv-excerpt">{excerpt}</p>

        <div className="dv-divider" />

        <div className="dv-meta">
          <span className="dv-time">
            {author}
            {createdPretty && (
              <>
                {" "}-{" "}
                <time dateTime={createdISO}>{createdPretty}</time>
              </>
            )}
          </span>

          {/* <Link className="dv-link" to={link}>Read More <ArrowIcon/></Link> */}
          <a className="dv-link" href={`/blog/${blog.slug}`} aria-label={`Read more: ${title}`}>
            Read More <ArrowIcon />
          </a>
        </div>
      </div>
    </article>
  );
}
