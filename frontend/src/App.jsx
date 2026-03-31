import { Routes, Route} from 'react-router-dom';

import Navbar from "./components/NavBar/NavBar.jsx";
import ScrollToTop from "./components/ScrollToTop.jsx";
import SubmitMCP from "./pages/MCPUploadForm/mcp_upload_form.jsx";
import Home from "./pages/Home/home.jsx";
import McpDisplay from "./pages/MCPDisplay/mcp_display.jsx";
import SecurityReview from "./pages/SecurityReview/security_review.jsx";
import Catalog from "./pages/Catalog/catalog.jsx";
import Footer from "./components/Footer.jsx";




export default function App() {
    return (
        <>
            <ScrollToTop />
            <Navbar/>
            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/submit" element={<SubmitMCP />} />
                <Route path="/mcp/:id" element={<McpDisplay />} />
                <Route path="/catalog" element={<Catalog />} />
                <Route path="/security-review/:id" element={<SecurityReview />} />
            </Routes>
            <Footer text="FED MCP"/>
        </>    
    );
}
