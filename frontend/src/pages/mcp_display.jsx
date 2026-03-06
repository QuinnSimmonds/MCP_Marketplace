import { useParams } from "react-router-dom";
import { MOCK_MCP_LISTINGS } from "../constants/mockData";

export default function McpDisplay() {
    const { id } = useParams();
    const listing = MOCK_MCP_LISTINGS.find((item) => item.id === id);

    if (!listing) return <div>Listing not found.</div>;

    return (
        <div>
            {/* render listing details */}
        </div>
    );
}