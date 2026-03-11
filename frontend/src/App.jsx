import { Routes, Route} from 'react-router-dom';
<<<<<<< HEAD
import Navbar from "./components/NavBar/NavBar.jsx";
import SubmitMCP from "./pages/MCPUploadForm/mcp_upload_form.jsx";
import Home from "./pages/Home/home.jsx";
import McpDisplay from "./pages/mcp_display";
=======
import Navbar from "./components/NavBar/NavBar.jsx";
import SubmitMCP from "./pages/MCPUploadForm/mcp_upload_form.jsx";
import Home from "./pages/Home/home.jsx";
import Footer from "./components/Footer.jsx";
>>>>>>> 7425558c85f8ed8921def0150986470a9cf5965e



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
