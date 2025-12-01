// src/components/Userpanel/Tutorial/TutorialCompiler/TutorialCompiler.jsx
import React, { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./TutorialCompiler.css";

const VANILLA_SNIPPETS = {
  html: "<h1>Hello World</h1>\n<p>Edit HTML/CSS/JS and see the preview →</p>",
  css: "body{font-family: Inter, system-ui, sans-serif; padding:16px}\nh1{color:#f39c12}",
  js: "console.log('Vanilla JS running ✅');",
};

const REACT_SNIPPETS = {
  html: "<!-- You can add extra HTML here if you want -->",
  css: "body{font-family: Inter, system-ui, sans-serif; padding:16px}\n#root{padding:8px;border:1px dashed #ddd;border-radius:8px}",
  js: `function App(){ return (<div><h1 style={{color:"#f39c12"}}>Hello React JSX</h1><p>Edit and it updates live.</p></div>) }
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);`,
};

export default function Compiler({
  mode: modeProp = "vanilla",
  initialHTML = "",
  initialCSS = "",
  initialJS = "",
}) {
  const navigate = useNavigate();

  // local mode (user can change via <select>)
  const [mode, setMode] = useState(modeProp);

  // choose starters based on mode if nothing passed in
  const starters =
    mode === "react" ? REACT_SNIPPETS : VANILLA_SNIPPETS;

  const [html, setHtml] = useState(initialHTML || starters.html);
  const [css, setCss] = useState(initialCSS || starters.css);
  const [js, setJs] = useState(initialJS || starters.js);

  // when mode changes, reset editors to that mode's starters
  useEffect(() => {
    const s = mode === "react" ? REACT_SNIPPETS : VANILLA_SNIPPETS;
    setHtml(s.html);
    setCss(s.css);
    setJs(s.js);
  }, [mode]);

  const iframeRef = useRef(null);

  const docSource = useMemo(() => {
    if (mode === "react") {
      return `<!doctype html><html><head><meta charset='utf-8'>
        <meta name='viewport' content='width=device-width, initial-scale=1'>
        <style>html,body{height:100%}body{margin:0}${css}</style>
        <script crossorigin src="https://unpkg.com/react@18/umd/react.development.js"></script>
        <script crossorigin src="https://unpkg.com/react-dom@18/umd/react-dom.development.js"></script>
        <script src="https://unpkg.com/@babel/standalone/babel.min.js"></script>
      </head>
      <body>
        <div id="root"></div>
        ${html}
        <script type="text/babel">${js}</script>
      </body></html>`;
    }
    return `<!doctype html><html><head><meta charset='utf-8'>
      <meta name='viewport' content='width=device-width, initial-scale=1'>
      <style>html,body{height:100%}body{margin:0}${css}</style>
    </head><body>${html}
      <script>${js}</script>
    </body></html>`;
  }, [mode, html, css, js]);

  useEffect(() => {
    const iframe = iframeRef.current;
    if (!iframe) return;
    const doc = iframe.contentDocument || iframe.contentWindow.document;
    doc.open();
    doc.write(docSource);
    doc.close();
  }, [docSource]);

  return (
    <div className="lab">
      {/* Top bar: Back + Mode selector */}
      <div className="lab-topbar">
        <button className="btn back-btn" onClick={() => navigate(-1)}>← Back</button>

        <div className="lab-modepicker">
          <label htmlFor="modeSelect">Mode:</label>
          <select
            id="modeSelect"
            className="select"
            value={mode}
            onChange={(e) => setMode(e.target.value)}
          >
            <option value="vanilla">Vanilla (HTML/CSS/JS)</option>
            <option value="react">React (JSX)</option>
          </select>
        </div>
      </div>

      <div className="lab-editors">
        <Editor label="HTML" value={html} onChange={setHtml} />
        <Editor label="CSS" value={css} onChange={setCss} />
        <Editor label="JS" value={js} onChange={setJs} />

        <div className="lab-actions">
          <button
            className="btn"
            onClick={() => {
              const s = mode === "react" ? REACT_SNIPPETS : VANILLA_SNIPPETS;
              setHtml(s.html);
              setCss(s.css);
              setJs(s.js);
            }}
          >
            Reset
          </button>
        </div>
      </div>

      <div className="lab-preview">
        <iframe
          title="preview"
          ref={iframeRef}
          sandbox="allow-forms allow-modals allow-pointer-lock allow-popups allow-presentation allow-same-origin allow-scripts"
        />
      </div>
    </div>
  );
}

function Editor({ label, value, onChange }) {
  return (
    <div className="ed">
      <div className="ed-bar">{label}</div>
      <textarea
        className="ed-ta"
        spellCheck={false}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}
