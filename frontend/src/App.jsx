
import { Routes, Route, Link } from 'react-router-dom';
import SubmitMCP from "./assets/pages/mcp_upload_form.jsx";
import Home from "./assets/pages/home.jsx";

export default function App() {
    return (
        <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/submit" element={<SubmitMCP />} />
        </Routes>
    );
}