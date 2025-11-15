import { useEffect, useState } from "react";
import { loadTrash, saveTrash, loadNotes, saveNotes } from "../storage";
import { useNavigate } from "react-router-dom";
import "./Trash.css";

type Note = {
  id: number;
  title: string;
  content: string;
  date: string;
};

export default function Trash() {
  const [trash, setTrash] = useState<Note[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    loadTrash().then(setTrash);
  }, []);

  const restoreNote = async (note: Note) => {
    const notes = await loadNotes();
    await saveNotes([...notes, note]);

    const remaining = trash.filter((n: Note) => n.id !== note.id);
    await saveTrash(remaining);
    setTrash(remaining);
  };

  const deleteForever = async (id: number) => {
    const remaining = trash.filter((n: Note) => n.id !== id);
    await saveTrash(remaining);
    setTrash(remaining);
  };

  const emptyTrash = async () => {
    await saveTrash([]);
    setTrash([]);
  };

  return (
    <div className="trash-container">

      <div className="trash-header">
        <button className="back-btn" onClick={() => navigate("/")}>←</button>
        <h1 className="trash-title">Trash</h1>
        <div className="menu-icon">⋮</div>
      </div>

      <div className="trash-list">
        {trash.map((note: Note) => (
          <div className="trash-card" key={note.id}>
            <div className="trash-info">
              <div className="trash-title-text">{note.title}</div>
              <div className="trash-date">Deleted: {note.date}</div>
            </div>

            <div className="trash-actions">
              <button className="restore-btn" onClick={() => restoreNote(note)}>
                <span className="material-icons">restore</span>
                <span>Restore</span>
                </button>

                <button className="delete-permanent-btn" onClick={() => deleteForever(note.id)}>
                <span className="material-icons">delete</span>
                </button>

            </div>
          </div>
        ))}
      </div>

      <p className="trash-note">Notes are automatically deleted after 30 days</p>

      <button className="empty-trash-btn" onClick={emptyTrash}>
        Empty Trash
      </button>

    </div>
  );
}
