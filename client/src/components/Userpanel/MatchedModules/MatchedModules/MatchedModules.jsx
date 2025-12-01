import React, {
  useEffect,
  useMemo,
  useRef,
  useState,
  useCallback,
  Suspense,
} from "react";
import { useNavigate } from "react-router-dom";
import "./MatchedModules.css";

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:8080";
const SHOW_DEBUG_URLS = false;

// ——— Simple inline icon (no extra import)
const ArrowIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" style={{ marginLeft: 6 }}>
    <path
      d="M13 5l7 7-7 7M5 12h14"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

// ——— Normalize URLs to avoid malformed image paths
const normalizeUrl = (u) =>
  typeof u === "string"
    ? u
        .replace(/\\/g, "/")
        .replace(/(^https?:)\/(?!\/)/, "$1//")
        .replace(/([^:]\/)\/+/g, "$1")
    : u;

/* ---------- lightweight in-view hook ---------- */
function useInView(options) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    if (!ref.current || inView) return;
    const io = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) {
        setInView(true);
        io.disconnect();
      }
    }, options);
    io.observe(ref.current);
    return () => io.disconnect();
  }, [options, inView]);

  return { ref, inView };
}

/* ---------- ModuleCard (kept inline but optimized) ---------- */
const ModuleCard = React.memo(({ m, index, onOpen }) => {
  const { ref, inView } = useInView({ rootMargin: "200px" });
  const AR_W = 4;
  const AR_H = 3;

  const primary = m.imageUrl;
  const fallback = m.course?.coverImage;
  const initialSrc = normalizeUrl(primary || fallback || "");
  const isHeroish = index < 2; // first 2 images are high priority

  return (
    <div
      ref={ref}
      className="mh-course-card"
      style={{
        contentVisibility: "auto",
        containIntrinsicSize: "420px 340px",
      }}
    >
      <div className="mh-card-thumb" style={{ aspectRatio: `${AR_W} / ${AR_H}` }}>
        {inView && initialSrc ? (
          <img
            src={initialSrc}
            alt={m.name || "Course"}
            className="mh-card-img"
            width={800}
            height={600}
            loading={isHeroish ? "eager" : "lazy"}
            decoding="async"
            fetchpriority={isHeroish ? "high" : "low"}
            onError={(e) => {
              e.currentTarget.style.display = "none";
              const fb = e.currentTarget.nextElementSibling;
              if (fb) fb.style.display = "flex";
              if (import.meta.env.DEV)
                console.warn("Image failed:", initialSrc);
            }}
          />
        ) : null}

        <div
          className="mh-card-fallback"
          style={{ display: initialSrc ? "none" : "flex" }}
        >
          DevHive
        </div>

        {m.course?.title && (
          <span className="mh-card-badge">{m.course.title}</span>
        )}
      </div>

      {SHOW_DEBUG_URLS && (
        <div
          style={{
            fontSize: 10,
            color: "#888",
            padding: "6px 10px 0",
            wordBreak: "break-all",
          }}
        >
          {initialSrc || "NO_IMG"}
        </div>
      )}

      <div className="mh-card-body">
        <h3 className="mh-card-title" title={m.name}>
          {m.name}
        </h3>
        <p className="mh-card-desc">
          {m.description ? `${m.description.slice(0, 140)}...` : ""}
        </p>

        <div className="mh-carddivider" />
        <div className="mh-cardmeta">
          <button className="mh-cardlink" onClick={() => onOpen(m)}>
            View Module <ArrowIcon />
          </button>
        </div>
      </div>
    </div>
  );
});

/* ---------- Main Component ---------- */
export default function MatchedModules() {
  const [modules, setModules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const navigate = useNavigate();
  const cacheRef = useRef(null);

  const handleOpen = useCallback((m) => navigate(`/modules/${m.id}`), [navigate]);

  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();

    (async () => {
      try {
        // ✅ Use cache (in-memory + localStorage)
        if (cacheRef.current) {
          setModules(cacheRef.current);
          setLoading(false);
          return;
        }

        const cached = localStorage.getItem("matchedModules");
        if (cached) {
          const parsed = JSON.parse(cached);
          cacheRef.current = parsed;
          setModules(parsed);
          setLoading(false);
          return;
        }

        setLoading(true);
        setErr("");

        const token = localStorage.getItem("token");
        const resp = await fetch(`${API_BASE}/me/modules`, {
          credentials: "include",
          headers: token ? { Authorization: `Bearer ${token}` } : {},
          signal: controller.signal,
        });

        if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
        const raw = await resp.json();

        const looksNested =
          raw.length && Array.isArray(raw[0].modules) && raw[0].modules.length >= 0;

        const flat = looksNested
          ? raw.flatMap((c) =>
              (c.modules || []).map((m) => ({
                id: m.id,
                name: m.name,
                description: m.description,
                imageUrl: normalizeUrl(m.imageUrl || ""),
                course: {
                  id: c.id,
                  title: c.title,
                  coverImage: normalizeUrl(c.coverImage || ""),
                },
              }))
            )
          : raw.map((m) => ({
              id: m.id,
              name: m.name,
              description: m.description,
              imageUrl: normalizeUrl(m.imageUrl || ""),
              course: {
                id: m.course?.id,
                title: m.course?.title,
                coverImage: normalizeUrl(m.course?.coverImage || ""),
              },
            }));

        if (!cancelled) {
          cacheRef.current = flat;
          localStorage.setItem("matchedModules", JSON.stringify(flat));
          setModules(flat);
        }
      } catch (e) {
        if (!cancelled && e.name !== "AbortError") {
          console.error(e);
          setErr("Failed to load matched modules. Please try again later.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, []);

  // ✅ useMemo ensures stable render & sort once
  const stableModules = useMemo(
    () =>
      [...modules].sort((a, b) =>
        String(a.name).localeCompare(String(b.name))
      ),
    [modules]
  );

  if (loading) {
    return (
      <section className="mh-courses-section">
        <div className="mh-courses-container">
          <h2 className="mh-courses-title">Matched Modules</h2>
          <div className="mh-courses-grid">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="mh-course-card skeleton"
                style={{ aspectRatio: "4 / 3" }}
              />
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (err) {
    return (
      <section className="mh-courses-section">
        <div className="mh-courses-container">
          <h2 className="mh-courses-title">Matched Modules</h2>
          <div className="mh-error">{err}</div>
        </div>
      </section>
    );
  }

  return (
    <section className="mh-courses-section">
      <div className="mh-courses-container">
        <h2 className="mh-courses-title">Matched Modules</h2>

        {stableModules.length === 0 ? (
          <div className="mh-empty">No modules matched your level yet.</div>
        ) : (
          <div className="mh-courses-grid">
            <Suspense fallback={<div>Loading...</div>}>
              {stableModules.map((m, idx) => (
                <ModuleCard key={m.id} m={m} index={idx} onOpen={handleOpen} />
              ))}
            </Suspense>
          </div>
        )}
      </div>
    </section>
  );
}
