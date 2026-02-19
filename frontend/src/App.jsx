import { Routes, Route } from 'react-router-dom';
import Navbar from "./components/Navbar";
import SubmitMCP from "./assets/pages/mcp_upload_form.jsx";
import Home from "./assets/pages/home.jsx";

export default function App() {
    return (
        <>
            <Navbar />
            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/submit" element={<SubmitMCP />} />
            </Routes>
        </>
    );
}
