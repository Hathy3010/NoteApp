import { useState } from "react";
import { loadNotes, saveNotes } from "../storage";
import { useNavigate } from "react-router-dom";
import "./AddNote.css";


export default function AddNote() {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const navigate = useNavigate();

  const handleSave = async () => {
    const finalTitle = title.trim() === "" ? "New Note" : title;

    const notes = await loadNotes();
    const newNote = {
      id: Date.now(),
      title: finalTitle,
      content,
     
      date: new Date().toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      }),
    };

    // ✅ lưu bằng spread để tránh mutate mảng gốc
    await saveNotes([...notes, newNote]);
    navigate("/");
  };

  return (
    <div className="add-container">
      <div className="add-card">

        <div className="add-header">
          <button onClick={handleSave} className="add-back">
            <span className="material-icons">arrow_back</span>
          </button>
        </div>

        <input
          className="add-title"
          placeholder="Title..."
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />

        <p className="add-date">
          Created: {new Date().toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
          })}
        </p>

        <textarea
          className="add-textarea"
          placeholder="Write your note..."
          value={content}
          onChange={(e) => setContent(e.target.value)}
        />

        <div className="add-toolbar">
          <button>**</button>
          <button>B</button>
          <button>I</button>
          <button>U</button>
          <button>☰</button>
          <button>✔</button>
        </div>

      </div>
    </div>
  );
}
