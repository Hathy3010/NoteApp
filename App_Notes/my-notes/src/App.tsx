import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./screens/Home";
import AddNote from "./screens/AddNote";
import Trash from "./screens/Trash"; 

export default function App() {
  return (
     <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/add" element={<AddNote />} />
        <Route path="/trash" element={<Trash />} />
    </Routes>
  );
}
