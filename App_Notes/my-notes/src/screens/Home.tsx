// src/screens/Home.tsx
import { useEffect, useState, useRef } from "react";
import { useNavigate, Link } from "react-router-dom";
import { loadNotes, saveNotes, loadTrash, saveTrash } from "../storage";
import "./Home.css";

type Note = {
  id: number;
  title: string;
  content: string;
  date: string; // expected string like "Nov 10, 2025"
};

type ContextMenuState = {
  x: number;
  y: number;
  id: number;
} | null;

export default function Home() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [search, setSearch] = useState("");
  const [contextMenu, setContextMenu] = useState<ContextMenuState>(null);

  const navigate = useNavigate();
  const menuRef = useRef<HTMLDivElement | null>(null);

  // Load notes on mount
  useEffect(() => {
    (async () => {
      const loaded = await loadNotes();
      // ensure array of Note objects
      setNotes(Array.isArray(loaded) ? loaded : []);
    })();
  }, []);

  // Close context menu on any click outside + Esc to close
  useEffect(() => {
    const onWindowClick = (ev: MouseEvent) => {
      // if clicked inside menuRef, don't close (we will handle via stopPropagation where needed)
      if (!menuRef.current) {
        setContextMenu(null);
        return;
      }
      const target = ev.target as Node | null;
      if (target && menuRef.current.contains(target)) {
        return; // don't close when clicking inside menu
      }
      setContextMenu(null);
    };
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === "Escape") setContextMenu(null);
    };
    window.addEventListener("click", onWindowClick);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("click", onWindowClick);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  // Delete (move to trash)
  const deleteNote = async (id: number) => {
    const currentNotes = Array.isArray(await loadNotes()) ? await loadNotes() : [];
    const trash = Array.isArray(await loadTrash()) ? await loadTrash() : [];

    const noteToMove = currentNotes.find((n: Note) => n.id === id);
    if (!noteToMove) return;

    const newTrash = [...trash, noteToMove];
    const updatedNotes = currentNotes.filter((n: Note) => n.id !== id);

    await saveTrash(newTrash);
    await saveNotes(updatedNotes);
    setNotes(updatedNotes);
    setContextMenu(null);
    // optional: navigate to trash view
    // navigate("/trash");
  };

  // Handler when clicking on a note-card: show the context menu at click position
  const onCardClick = (e: React.MouseEvent, id: number) => {
    // show menu at click position
    e.preventDefault();
    e.stopPropagation(); // avoid bubbling to window click
    setContextMenu({
      x: e.clientX,
      y: e.clientY,
      id,
    });
  };

  const filteredNotes = notes.filter((note) =>
    (note.title ?? "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="home-container">
      <div className="home-header">
        <h1 className="home-title">My Notes</h1>
      </div>

      <input
        className="search-box"
        placeholder="Search notes..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <div className="notes-grid">
        {filteredNotes.map((note) => (
          <div
            key={note.id}
            className="note-card"
            onClick={(e) => onCardClick(e, note.id)}
            // also support right-click if you want:
            onContextMenu={(e) => {
              e.preventDefault();
              onCardClick(e as any, note.id);
            }}
          >
            <div className="note-title">{note.title ?? "Untitled"}</div>

            <div className="note-content">
              {(note.content ?? "").slice(0, 80) /* safe because default "" */}
            </div>

            <div className="note-footer">
              <span className="note-date">
                {/* show only date (no time) */}
                {new Date(note.date).toLocaleDateString(undefined, {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}
              </span>
            </div>
          </div>
        ))}
      </div>

      <Link to="/add">
        <button className="add-btn">+</button>
      </Link>

      {/* Context menu rendered at top-level so it can appear anywhere near click */}
      {contextMenu && (
        <div
          ref={menuRef}
          className="context-menu"
          style={{
            position: "fixed",
            top: contextMenu.y,
            left: contextMenu.x,
            zIndex: 9999,
          }}
          onClick={(e) => {
            // prevent the window click listener from immediately closing the menu when clicking inside it
            e.stopPropagation();
          }}
        >
          <button
            className="context-menu-button"
            onClick={() => {
              deleteNote(contextMenu.id);
              // optionally navigate to trash after deleting:
              navigate("/trash");
            }}
          >
            Delete
          </button>
        </div>
      )}
    </div>
  );
}
