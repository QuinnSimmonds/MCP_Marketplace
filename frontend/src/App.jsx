import { Routes, Route} from 'react-router-dom';
import Navbar from "./components/NavBar/NavBar.jsx";
import SubmitMCP from "./pages/MCPUploadForm/mcp_upload_form.jsx";
import Home from "./pages/Home/home.jsx";
import Footer from "./components/Footer.jsx";



export default function App() {
    return (
        <>
            <Navbar/>
            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/submit" element={<SubmitMCP />} />
            </Routes>
            <Footer text="MCP Marketplace"/>
        </>    
    );
}
