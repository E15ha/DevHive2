import React, { useEffect, useMemo, useRef, useState } from "react";
import "./TodoList.css";
import { FiEdit2, FiTrash2, FiSave, FiX, FiPlus } from "react-icons/fi";

const API_BASE = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/+$/, "");

export default function TodoList() {
  const [todos, setTodos] = useState([]);
  const [text, setText] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [showNew, setShowNew] = useState(false); // header plus button se toggle

  const newInputRef = useRef(null);

  const token = localStorage.getItem("token");

  const headers = useMemo(
    () => ({
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    }),
    [token]
  );

  // Load todos
  const load = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch(`${API_BASE}/api/todos`, {
        headers,
        credentials: "include",
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setTodos(Array.isArray(data) ? data : []);
    } catch {
      setError("Failed to load todos");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line
  }, []);

  // CRUD
  const addTodo = async (e) => {
    e?.preventDefault();
    const t = text.trim();
    if (!t) return;
    setSaving(true);
    try {
      const res = await fetch(`${API_BASE}/api/todos`, {
        method: "POST",
        headers,
        credentials: "include",
        body: JSON.stringify({ text: t }),
      });
      if (!res.ok) throw new Error();
      const item = await res.json();
      setTodos((prev) => [item, ...prev]);
      setText("");
      setShowNew(false);
    } catch {
      setError("Failed to add item");
    } finally {
      setSaving(false);
    }
  };

  const toggleDone = async (id, done) => {
    // optimistic toggle + "complete" feel
    setTodos((prev) => prev.map((t) => (t._id === id ? { ...t, done } : t)));
    try {
      await fetch(`${API_BASE}/api/todos/${id}`, {
        method: "PATCH",
        headers,
        credentials: "include",
        body: JSON.stringify({ done }),
      });
    } catch {
      setTodos((prev) => prev.map((t) => (t._id === id ? { ...t, done: !done } : t)));
    }
  };

  const startEdit = (id, current) => {
    setEditingId(id);
    setEditText(current);
  };

  const saveEdit = async (id) => {
    const t = editText.trim();
    if (!t) return;
    try {
      const res = await fetch(`${API_BASE}/api/todos/${id}`, {
        method: "PATCH",
        headers,
        credentials: "include",
        body: JSON.stringify({ text: t }),
      });
      if (!res.ok) throw new Error();
      const updated = await res.json();
      setTodos((prev) => prev.map((x) => (x._id === id ? updated : x)));
      setEditingId(null);
      setEditText("");
    } catch {
      setError("Failed to save edit");
    }
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditText("");
  };

  const removeTodo = async (id) => {
    const prev = todos;
    setTodos((p) => p.filter((x) => x._id !== id));
    try {
      const res = await fetch(`${API_BASE}/api/todos/${id}`, {
        method: "DELETE",
        headers,
        credentials: "include",
      });
      if (!res.ok) throw new Error();
    } catch {
      setError("Failed to delete");
      setTodos(prev);
    }
  };

  const clearCompleted = async () => {
    const prev = todos;
    setTodos((p) => p.filter((x) => !x.done));
    try {
      await fetch(`${API_BASE}/api/todos`, {
        method: "DELETE",
        headers,
        credentials: "include",
      });
    } catch {
      setError("Failed to clear completed");
      setTodos(prev);
    }
  };

  // header add button -> open input + focus
  const onClickAdd = () => {
    setShowNew((s) => !s);
    setTimeout(() => newInputRef.current?.focus(), 0);
  };

  return (
    <div className="todo-card">
      {/* Header */}
      <div className="todo-header">
        <h3 className="todo-title">To Do List</h3>
        <button
          type="button"
          className="icon-btn primary"
          onClick={onClickAdd}
          title={showNew ? "Close" : "Add"}
          aria-label="Add"
        >
          <FiPlus size={18} />
        </button>
      </div>

      {/* Slide-down add form */}
      <form
        className={`todo-new ${showNew ? "open" : ""}`}
        onSubmit={addTodo}
        aria-hidden={!showNew}
      >
        <input
          ref={newInputRef}
          className="todo-input"
          placeholder="Add a new task…"
          value={text}
          onChange={(e) => setText(e.target.value)}
          disabled={saving}
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              setShowNew(false);
              setText("");
            }
          }}
        />
        <button
          className="btn add-submit"
          type="submit"
          disabled={!text.trim() || saving}
        >
          Add
        </button>
      </form>

      {error && <div className="todo-error">{error}</div>}

      {loading ? (
        <div className="todo-empty">Loading…</div>
      ) : todos.length === 0 ? (
        <div className="todo-empty">No tasks yet. Click + to add your first!</div>
      ) : (
        <ul className="todo-list">
          {todos.map((item) => (
            <li key={item._id} className={`todo-item ${item.done ? "done" : ""}`}>
              <div className="todo-left">
                {/* Large themed checkbox */}
                <label className="chk-large">
                  <input
                    type="checkbox"
                    checked={!!item.done}
                    onChange={(e) => toggleDone(item._id, e.target.checked)}
                  />
                  <span className="box" />
                </label>

                {editingId === item._id ? (
                  <input
                    className="todo-edit-input"
                    value={editText}
                    onChange={(e) => setEditText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") saveEdit(item._id);
                      if (e.key === "Escape") cancelEdit();
                    }}
                    autoFocus
                  />
                ) : (
                  <span className="todo-text">{item.text}</span>
                )}
              </div>

              <div className="todo-actions">
                {editingId === item._id ? (
                  <>
                    <button
                      type="button"
                      className="icon-btn"
                      onClick={() => saveEdit(item._id)}
                      title="Save"
                      aria-label="Save"
                    >
                      <FiSave size={18} />
                    </button>
                    <button
                      type="button"
                      className="icon-btn secondary"
                      onClick={cancelEdit}
                      title="Cancel"
                      aria-label="Cancel"
                    >
                      <FiX size={18} />
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      className="icon-btn"
                      onClick={() => startEdit(item._id, item.text)}
                      title="Edit"
                      aria-label="Edit"
                    >
                      <FiEdit2 size={18} />
                    </button>
                    <button
                      type="button"
                      className="icon-btn danger"
                      onClick={() => removeTodo(item._id)}
                      title="Delete"
                      aria-label="Delete"
                    >
                      <FiTrash2 size={18} />
                    </button>
                  </>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}

      <div className="todo-footer">
        <span>
          {todos.filter((t) => !t.done).length} left / {todos.length} total
        </span>
        <button className="btn secondary small" onClick={clearCompleted}>
          Clear completed
        </button>
      </div>
    </div>
  );
}
