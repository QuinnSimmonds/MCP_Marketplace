import { Routes, Route} from 'react-router-dom';
import Navbar from "./component/NavBar";
import SubmitMCP from "./pages/mcp_upload_form.jsx";
import Home from "./pages/home.jsx";
import McpDisplay from "./pages/mcp_display";



export default function App() {
    return (
        <>
            <Navbar/>
            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/submit" element={<SubmitMCP />} />
                <Route path="/mcp/:id" element={<McpDisplay />} />
            </Routes>
        </>    
    );
}
