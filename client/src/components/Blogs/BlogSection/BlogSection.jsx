import React, { useEffect, useMemo, useRef, useState } from "react";
import { fetchBlogs } from "./blogApi";
import BlogCard from "./BlogCard";
import "./blog.css";

const LIMIT = 9;

export default function BlogSection() {
  const [blogs, setBlogs] = useState([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [err, setErr] = useState("");

  const abortRef = useRef(null);

  // debounce search (250ms)
  const debouncedSearch = useDebouncedValue(search, 250);

  const hasMore = useMemo(() => blogs.length < total, [blogs.length, total]);
  const isEmpty = !loading && !err && blogs.length === 0;

  // reset list on search change
  useEffect(() => {
    setErr("");
    setBlogs([]);
    setPage(1);
  }, [debouncedSearch]);

  // fetch data
  useEffect(() => {
    loadData(page, page === 1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, debouncedSearch]);

  // abort on unmount
  useEffect(() => {
    return () => {
      if (abortRef.current) abortRef.current.abort();
    };
  }, []);

  const loadData = async (pageNum, isFirstPage) => {
    if (abortRef.current) abortRef.current.abort();
    const ctl = new AbortController();
    abortRef.current = ctl;

    if (isFirstPage) setLoading(true);
    else setLoadingMore(true);
    setErr("");

    try {
      const res = await fetchBlogs({
        page: pageNum,
        limit: LIMIT,
        search: debouncedSearch || undefined,
        raw: true,
        signal: ctl.signal,
      });

      setTotal(res.total ?? (res.results?.length || 0));

      setBlogs((prev) => {
        const nextList = isFirstPage ? res.results : [...prev, ...res.results];
        const seen = new Set();
        return nextList.filter((b) => {
          const key = b._id || b.id || b.slug || b.title;
          if (seen.has(key)) return false;
          seen.add(key);
          return true;
        });
      });
    } catch (e) {
      if (e.name !== "AbortError") setErr("Couldn't load blogs.");
    } finally {
      if (isFirstPage) setLoading(false);
      else setLoadingMore(false);
    }
  };

  const onRetry = () => loadData(page, page === 1);
  const onLoadMore = () => {
    if (!loadingMore && hasMore) setPage((p) => p + 1);
  };

  return (
    <section className="blog-wrapperssection">
      <div className="dv-container">
        {/* Controls */}
        <div className="dv-controls">
          <input
            className="dv-input"
            placeholder="Search blogs…"
            aria-label="Search blogs"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {/* tag dropdown removed */}
        </div>

        {err && (
          <div className="dv-error" role="alert">
            {err}{" "}
            <button className="dv-btn dv-btn-retry" onClick={onRetry}>
              Retry
            </button>
          </div>
        )}

        {isEmpty && (
          <div className="dv-empty">
            No blogs found{debouncedSearch ? ` for “${debouncedSearch}”` : ""}.
          </div>
        )}

        <div className="dv-grid">
          {loading
            ? Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="dv-card dv-skel" aria-hidden="true">
                  <div className="dv-thumb" />
                  <div className="dv-body">
                    <div className="dv-sk dv-sk-title" />
                    <div className="dv-sk" />
                    <div className="dv-sk dv-sk-short" />
                    <div className="dv-divider" />
                    <div className="dv-meta">
                      <span className="dv-time">&nbsp;</span>
                      <span className="dv-link dv-sk-pill">&nbsp;</span>
                    </div>
                  </div>
                </div>
              ))
            : blogs.map((b) => (
                <BlogCard key={b._id || b.id || b.slug || b.title} blog={b} />
              ))}
        </div>

        {!loading && !err && hasMore && (
          <div className="dv-loadmore">
            <button className="dv-btn" onClick={onLoadMore} disabled={loadingMore}>
              {loadingMore ? "Loading…" : "Load more"}
            </button>
            <div className="dv-hint">
              Showing {blogs.length} of {total}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

/* ---------- tiny hook for debounce ---------- */
function useDebouncedValue(value, delay = 250) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return v;
}
