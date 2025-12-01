import React, { useEffect, useState } from "react";
import "./blog.css";
import axios from "axios";
import authorIcon from "../../assets/logo.png";

const BlogSection = () => {
  const [blogs, setBlogs] = useState([]);
  const [mainBlog, setMainBlog] = useState(null);

  useEffect(() => {
    axios
      .get("http://localhost:8080/api/blogs?limit=3") // fetch latest 3 blogs
      .then((res) => {
        const items = res.data.results || [];

        if (items.length > 0) {
          setMainBlog(items[0]);     // first = main blog
          setBlogs(items.slice(1));  // remaining = sidebar
        }
      })
      .catch((err) => console.error("Failed to fetch blogs:", err));
  }, []);

  if (!mainBlog) return <p>Loading blogs...</p>;

  return (
    <section className="blog-section">
      <div className="blog-header">
        <span className="blog-tag">News & Blogs</span>
        <h2 className="blog-heading">Latest News & Blog</h2>
      </div>

      <div className="blog-grid">
        
        {/* ------------------ MAIN BLOG ------------------ */}
        <div className="main-blog">
          <div className="blog-img-box">
            <img src={mainBlog.mainImageUrl} alt={mainBlog.title} />
            
            <span className="blog-date">
              {new Date(mainBlog.createdAt).toLocaleDateString("en-US", {
                day: "numeric",
                month: "short",
              })}
            </span>
          </div>

          <div className="blog-content">
            <h3>{mainBlog.title}</h3>

            <p>{mainBlog.excerpt || mainBlog.description?.slice(0, 180)}...</p>

            <div className="blog-author">
              <img src={authorIcon} alt="author" />
              <span>By: {mainBlog.author || "DevHive Team"}</span>

              
            </div>
          </div>
        </div>

        {/* ------------------ SIDE BLOGS ------------------ */}
        <div className="side-blogs">
          {blogs.map((b) => (
            <div className="side-blog" key={b._id}>
              <img src={b.mainImageUrl} alt={b.title} />

              <span className="blog-date">
                {new Date(b.createdAt).toLocaleDateString("en-US", {
                  day: "numeric",
                  month: "short",
                })}
              </span>

              <p>{b.title}</p>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
};

export default BlogSection;
