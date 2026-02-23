import { Routes, Route, Link } from 'react-router-dom';
import Navbar from "./component/NavBar";


import SubmitMCP from "./pages/mcp_upload_form.jsx";
import Home from "./pages/home.jsx";

import './App.css';


export default function App() {
    return (
        <>
            <Navbar />
            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/submit" element={<SubmitMCP />} />
            </Routes>
        </>    );
}
