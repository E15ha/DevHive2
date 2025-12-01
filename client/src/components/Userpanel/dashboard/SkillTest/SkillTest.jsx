import React, { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { EditorState, Compartment } from "@codemirror/state";
import { EditorView, keymap, lineNumbers } from "@codemirror/view";
import { defaultKeymap, history, historyKeymap } from "@codemirror/commands";
import { html as cmHTML } from "@codemirror/lang-html";
import { css as cmCSS } from "@codemirror/lang-css";
import { javascript as cmJS } from "@codemirror/lang-javascript";

import "./SkillTest.css";
// ✅ STEP 1: Helper ko import karein (apna path theek kar lein)
import fetchWithAuth from "../../../../api/api"; // Path check kar lein

// ✅ API_BASE ko yahan hardcode kar rahe hain
const API_BASE = "http://localhost:8080";

// --- ✅ YAHAN FIX KIYA GAYA HAI (STEP 3) ---

// user-specific storage keys
const uid = localStorage.getItem("currentUserId") || "anon"; // <-- Yeh ID hai
const userEmail = localStorage.getItem("currentUserEmail") || "anon"; // <-- Yeh Email hai (Step 1 se)

console.log("Current User Email:", userEmail); // Ab yeh sahi email log karega

const LVL_KEY = `selectedLevel:${uid}`;
const DONE_KEY = `assessment:completed:${uid}`;
const RES_KEY = `assessment:result:${uid}`;
// --- End of Fix ---


/* -------- Helper Functions -------- */
function toProperLevel(v) {
  const t = String(v || "")
    .trim()
    .toLowerCase();
  if (t === "beginner") return "Beginner";
  if (t === "intermediate") return "Intermediate";
  if (t === "advanced") return "Advanced";
  return "Beginner";
}

function aggregateByModule(details = []) {
  const counts = new Map();
  for (const d of details) {
    const mod = String(d.module || "Unknown").trim();
    const lvl = toProperLevel(d.evaluatedLevel ?? d.innerLevel);
    const c = counts.get(mod) || { Beginner: 0, Intermediate: 0, Advanced: 0 };
    c[lvl] = (c[lvl] || 0) + 1;
    counts.set(mod, c);
  }
  return Array.from(counts.entries()).map(([module, c]) => {
    const majority = Object.entries(c).sort((a, b) => b[1] - a[1])[0][0];
    return { module, level: majority };
  });
}

/* -------- CodeMirror Editor -------- */
const CodeMirrorEditor = ({
  language = "javascript",
  value = "",
  onChange,
}) => {
  const hostRef = useRef(null);
  const viewRef = useRef(null);
  const langCompartmentRef = useRef(new Compartment());

  const getLang = (l) => {
    const x = (l || "").toLowerCase();
    if (x === "html") return cmHTML();
    if (x === "css") return cmCSS();
    return cmJS({ jsx: true });
  };

  useEffect(() => {
    if (viewRef.current || !hostRef.current) return;
    const start = EditorState.create({
      doc: value,
      extensions: [
        lineNumbers(),
        history(),
        keymap.of([...defaultKeymap, ...historyKeymap]),
        langCompartmentRef.current.of(getLang(language)),
        EditorView.updateListener.of((v) => {
          if (v.docChanged) onChange?.(v.state.doc.toString());
        }),
        EditorView.theme({
          "&": { backgroundColor: "#fff" },
          ".cm-content": { fontFamily: "monospace", fontSize: "14px" },
          ".cm-gutters": {
            backgroundColor: "#f9f9f9",
            color: "#6b7785",
            borderRight: "1px solid #dcdfe4",
          },
          "&.cm-editor": { borderRadius: 10, border: "1px solid #dcdfe4" },
        }),
      ],
    });
    viewRef.current = new EditorView({ state: start, parent: hostRef.current });
  }, []);

  useEffect(() => {
    if (viewRef.current) {
      viewRef.current.dispatch({
        effects: langCompartmentRef.current.reconfigure(getLang(language)),
      });
    }
  }, [language]);

  useEffect(() => {
    if (!viewRef.current) return;
    const cur = viewRef.current.state.doc.toString();
    if (cur !== value) {
      viewRef.current.dispatch({
        changes: { from: 0, to: cur.length, insert: value },
      });
    }
  }, [value]);

  useEffect(() => {
    return () => {
      if (viewRef.current) {
        viewRef.current.destroy();
        viewRef.current = null;
      }
    };
  }, []);

  return <div ref={hostRef} className="cm-host" />;
};

/* -------- MultiEditor -------- */
const MultiEditor = ({ q, value = {}, onChange, mode = "vanilla" }) => {
  const langs = mode === "react" ? ["jsx", "css"] : ["html", "css", "js"];
  const [active, setActive] = useState(langs[0]);

  useEffect(() => {
    setActive(langs[0]);
  }, [q?.id, mode]);

  const handle = (lang) => (val) => onChange({ ...value, [lang]: val });

  return (
    <div className="multi-editor">
      <div className="editor-tabs">
        {langs.map((t) => (
          <button
            key={t}
            type="button"
            className={`tab ${active === t ? "active" : ""}`}
            onClick={() => setActive(t)}
          >
            {t.toUpperCase()}
          </button>
        ))}
      </div>
      <CodeMirrorEditor
        language={active}
        value={
          value?.[active] ??
          (mode === "react"
            ? active === "jsx"
              ? q.starterCode || ""
              : ""
            : active === "html"
            ? q.starterCode || ""
            : "")
        }
        onChange={handle(active)}
      />
    </div>
  );
};

/* -------- IFrame Preview -------- */
/* -------- IFrame Preview (Smart Fix) -------- */
const IFramePreview = ({ answers = {}, mode = "vanilla" }) => {
  const [doc, setDoc] = useState("");

  const html = answers.html || "";
  const css = answers.css || "";
  const js = answers.js || answers.javascript || "";
  const jsx = answers.jsx || "";

  const nextDoc = useMemo(() => {
    if (mode === "react") {
    
      const cleanJsx = jsx.replace(/import\s+.*?from\s+['"].*?['"];?/g, '// import removed by editor');

      return `<!doctype html><html><head>
<meta charset="utf-8" />
<style>
  body { font-family: sans-serif; padding: 10px; }
  ${css}
</style>
<script crossorigin src="https://unpkg.com/react@18/umd/react.development.js"></script>
<script crossorigin src="https://unpkg.com/react-dom@18/umd/react-dom.development.js"></script>
<script crossorigin src="https://unpkg.com/@babel/standalone/babel.min.js"></script>
</head><body>
<div id="root"></div>

<script>
  window.onerror = function(message, source, lineno, colno, error) {
    const pre = document.createElement('pre');
    pre.style.color = 'red';
    pre.style.background = '#fff0f0';
    pre.style.padding = '10px';
    pre.textContent = 'Syntax/Build Error: ' + message;
    document.body.prepend(pre);
  };
</script>

<script type="text/babel">
  try {
    // Inject User Code (Cleaned)
    ${cleanJsx}

    // Auto-Render Logic
    if (typeof App !== 'undefined') {
      const root = ReactDOM.createRoot(document.getElementById('root'));
      root.render(<App />);
    } else {
      // Gentle warning if no App is found
      const rootDiv = document.getElementById('root');
      if (!rootDiv.innerHTML) {
         rootDiv.innerHTML = '<div style="color:#888; text-align:center; margin-top:50px;">Component loaded.<br/>To see output, create a component named <b>const App = ...</b></div>';
      }
    }
  } catch (e) {
    // Runtime Errors
    const pre = document.createElement('pre'); 
    pre.style.color='red'; 
    pre.textContent = 'Runtime Error: ' + String(e);
    document.body.appendChild(pre);
  }
</script></body></html>`;
    }

    // Vanilla Mode
    return `<!doctype html><html><head><meta charset="utf-8"/>
<style>${css}</style></head><body>
${html}
<script>
try { ${js} } catch(e) {
  document.body.innerHTML += '<pre style="color:red;padding:8px;">'+e+'</pre>';
}
</script></body></html>`;
  }, [mode, html, css, js, jsx]);

  useEffect(() => {
    const t = setTimeout(() => setDoc(nextDoc), 300);
    return () => clearTimeout(t);
  }, [nextDoc]);

  return (
    <iframe
      title="Preview"
      className="preview-frame"
      srcDoc={doc}
      sandbox="allow-scripts"
      style={{ width: "100%", height: "100%", border: "none" }} 
    />
  );
};
/* -------- SkillTest Component -------- */
const SkillTest = ({ level = "Beginner" }) => {
  const navigate = useNavigate();
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [step, setStep] = useState(0);
  const [isLoadingQs, setIsLoadingQs] = useState(true);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);
  const [mode, setMode] = useState("vanilla");

  const current = questions[step];

  useEffect(() => {
    const m = (current?.module || "").toLowerCase();
    setMode(m === "react" ? "react" : "vanilla");
  }, [current?.id, current?.module]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setIsLoadingQs(true);
      setError(null);
      setResult(null);
      setAnswers({});
      setStep(0);
      try {
        
        const url = `${API_BASE}/api/skill-questions/mixed?topLevel=${encodeURIComponent(
          level
        )}&size=6&balance=module`;
        
        // ✅ 'fetch' ko 'fetchWithAuth' se replace karein
        // Humne method: 'GET' hata diya kyunki GET default hota hai
        const res = await fetchWithAuth(url); 
        
        // ✅ 401 Error check ki zaroorat nahin, helper khud karega

        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const raw = await res.json();
        const normalized = (raw || []).map((q, i) => ({
          id: q._id || q.id || String(i),
          text: q.text || "Untitled",
          module: q.module || "",
          innerLevel: q.innerLevel || "",
          topLevel: q.topLevel || level,
          starterCode: q.starterCode || "",
        }));
        if (!cancelled) setQuestions(normalized);
      } catch (e) {
         // Agar error 401 (logout) ka hai toh helper khud handle kar lega
        if (!cancelled && e.message !== 'User not authenticated') {
           setError(e.message);
        }
      } finally {
        if (!cancelled) setIsLoadingQs(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [level]);

  const updateAnswer = (bundle) => {
    if (!current) return;
    setAnswers((prev) => ({
      ...prev,
      [current.id]: { ...(prev[current.id] || {}), ...bundle },
    }));
  };

  
  const evaluateServerFirst = async () => {
  setError(null);
  setIsEvaluating(true);

  try {
    const payload = questions.map((q) => {
      const a = answers[q.id] || {};
      const code = [
        a.html || "",
        a.css || "",
        a.js || a.javascript || "",
        a.jsx || "",
      ]
        .map((s) => (s || "").trim())
        .filter(Boolean)
        .join("\n\n/* --- */\n\n");

      return {
        id: q.id,
        code,
        prompt: q.text,
        module: q.module,
        innerLevel: q.innerLevel,
      };
    });

    // 🚀 IMPORTANT: ONLY NAVIGATE — NO API CALL HERE
    navigate("/skill-assessment/evaluating", {
      state: {
        payload: {
          userEmail,
          level,
          answers: payload,
        },
      },
    });
  } catch (e) {
    console.error("Navigation to evaluating failed:", e);
    setIsEvaluating(false);
    setError("Something went wrong, please try again.");
  }
};

  const goNext = async () => {
    if (step < questions.length - 1) setStep((s) => s + 1);
    else await evaluateServerFirst();
  };

  return (
    <div className="skill-test">
      <h2>🐝 DevHive Skill Test — {level}</h2>
      {error && (
        <div className="error-box">
          <strong>{error}</strong>
        </div>
      )}
      {isLoadingQs && <p className="muted">⏳ Loading questions…</p>}

      {!result && !isLoadingQs && current && (
        <>
          <div className="pane-grid">
            {/* Left Panel */}
            <div className="pane left">
              <div className="CARD">
                <div className="question-title">
                  {current.text}
                  <span className="chip">
                    {current.module} / {current.innerLevel || "—"}
                  </span>
                  <span className="chip small">Track: {current.topLevel}</span>
                </div>
                <MultiEditor
                  key={current.id}
                  q={current}
                  value={answers[current.id] || {}}
                  onChange={updateAnswer}
                  mode={mode}
                />
              </div>
            </div>

            {/* Right Panel */}
            <div className="pane right">
              <div className="CARD">
                <div className="preview-title">Overview / Live Output</div>
                <IFramePreview
                  answers={answers[current.id] || {}}
                  mode={mode}
                />
              </div>
            </div>
          </div>

          <div className="footer-row">
            <button
              className="btn secondary"
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              disabled={step === 0}
            >
              Previous
            </button>

            <div className="progress">
              Question {step + 1} of {questions.length || 0}
            </div>

            <button className="btn primary" onClick={goNext}>
              {step < questions.length - 1 ? "Next" : "Finish"}
            </button>
          </div>
        </>
      )}

      

      {result && (
        <div className="result-container">
          <h2>Overall Track: {result.overallLevel}</h2>
          <h3>Module-wise Summary</h3>
          {result.nextLearningPath.map((m) => (
            <div key={m.module} className="module-summary-item">
              <strong>{m.module.toUpperCase()}</strong> → AI: {m.evaluatedLevel}
              <br />
              <small>Next Levels: {m.nextLearningPath.join(" → ")}</small>
            </div>
          ))}

          <h3 style={{ marginTop: 16 }}>Per-question Breakdown</h3>
          <div className="result-list">
            {result.details.map((d, i) => (
              <div key={d.id || i} className="result-item">
                <div>
                  <strong>Q{i + 1}:</strong> {d.prompt}
                </div>
                <div className="q-level">{d.evaluatedLevel}</div>
              </div>
            ))}
          </div>

          <button
            className="btn primary start-learning"
            onClick={() => navigate("/dashboard", { replace: true })}
          >
            Start Learning →
          </button>
        </div>
      )}
    </div>
  );
};

export default SkillTest;