import { Routes, Route} from 'react-router-dom';

import Navbar from "./components/NavBar/NavBar.jsx";
import SubmitMCP from "./pages/MCPUploadForm/mcp_upload_form.jsx";
import Home from "./pages/Home/home.jsx";
import McpDisplay from "./pages/MCPDisplay/mcp_display.jsx";
import Footer from "./components/Footer.jsx";




export default function App() {
    return (
        <>
            <Navbar/>
            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/submit" element={<SubmitMCP />} />
                <Route path="/mcp/:id" element={<McpDisplay />} />
            </Routes>
            <Footer text="FED MCP"/>
        </>    
    );
}
