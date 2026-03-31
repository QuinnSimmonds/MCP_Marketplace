import { Link } from "react-router-dom";
import React, { useEffect, useState } from "react";
import { useRole } from "../../context/RoleContext";
import { ROLES } from "../../constants/roles";
import ListingCard from "../../components/ListingCard/ListingCard";
import Chatbot from "../../components/Chatbot/Chatbot.jsx";
import SearchBar from "../../components/SearchBar/SearchBar";
import styles from "./home.module.css";

function Hero({ role }) {
    return (
        <div className={styles.heroTitle}>
            <div>Federal MCP Server Marketplace</div>
            <div className={styles.heroSubtitle}>
                {role === ROLES.AGENCY_USER
                    ? "Browse and submit MCP servers for federal reuse."
                    : "Review submitted MCP servers for security compliance."}
            </div>
        </div>
    );
}

function PopularSection({ listings, loading }) {
    return (
        <div className={styles.catalogSection}>
            <div className={styles.catalogHeader}>
                <h2 className={styles.catalogTitle}>Most Popular MCP Servers</h2>
                <Link to="/catalog" className={styles.viewAll}>View All →</Link>
            </div>

            {loading && (
                <div className={styles.loadingText}>Loading popular servers...</div>
            )}

            {!loading && listings.length === 0 && (
                <div className={styles.emptyText}>No usage data available yet.</div>
            )}

            {!loading && listings.length > 0 && (
                <div className={styles.grid}>
                    {listings.map((item) => (
                        <Link
                            key={item.id}
                            to={`/mcp/${item.id}`}
                            style={{ textDecoration: "none", color: "inherit" }}
                        >
                            <ListingCard item={item} />
                        </Link>
                    ))}
                </div>
            )}
        </div>
    );
}

const mapApiToListing = (m) => ({
    id: m.id,
    name: m.name ?? m.mcp_server_name ?? "Untitled MCP",
    description: m.description ?? "",
    status: m.status ?? "Pending",
    maturity: m.maturity ?? m.maturity_level ?? "MVP",
    category: m.category ?? "Uncategorized",
    agencies: Array.isArray(m.agencies)
        ? m.agencies
        : typeof m.agencies === "string"
            ? m.agencies.split(",").map(s => s.trim())
            : []
});

async function fetchClickCount(serverId) {
    try {
        const res = await fetch(
            `http://localhost:8000/api/analytics/summary?server_id=${serverId}`
        );
        if (!res.ok) return 0;
        const data = await res.json();
        return data.github_clicks ?? 0;
    } catch {
        return 0;
    }
}

export default function Home() {
    const { role } = useRole();

    const [popular, setPopular] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const load = async () => {
            try {
                setLoading(true);
                setError("");

                const res = await fetch(`http://localhost:8000/api/mcp-submissions/?role=${role}`);
                if (!res.ok) throw new Error(`API error: ${res.status}`);

                const data = await res.json();
                const allListings = data.map(mapApiToListing);

                // Fetch click counts for each MCP in parallel
                const withClicks = await Promise.all(
                    allListings.map(async (listing) => ({
                        ...listing,
                        clicks: await fetchClickCount(listing.id),
                    }))
                );

                // Sort by most clicks, take top 6
                const sorted = withClicks
                    .sort((a, b) => b.clicks - a.clicks)
                    .slice(0, 6);

                setPopular(sorted);
            } catch (e) {
                setError(e?.message || "Failed to load listings.");
            } finally {
                setLoading(false);
            }
        };

        load();
    }, [role]);

    return (
        <div className={styles.page}>
            <div className={styles.container}>
                <div className={styles.card}>
                    <Hero role={role} />

                    {error && (
                        <div style={{ color: "crimson", marginTop: 12 }}>{error}</div>
                    )}

                    <PopularSection listings={popular} loading={loading} />
                    <SearchBar onQuery={() => {}} />
                    <Catalog listings={listings} loading={loading} error={error} />
                </div>
            </div>
            <Chatbot />
        </div>
    );
}
