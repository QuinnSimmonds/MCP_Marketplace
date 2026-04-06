import { Link, useNavigate } from "react-router-dom";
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
                <Link
                    to="/catalog?sort_by=popularity&sort_order=asc"
                    className={styles.viewAllLink}
                >
                    View All
                </Link>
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

function RecentSection({ listings, loading }) {
    return (
        <div className={styles.catalogSection}>
            <div className={styles.catalogHeader}>
                <h2 className={styles.catalogTitle}>Recently Added MCP Servers</h2>
                <Link
                    to="/catalog?sort_by=created_at&sort_order=desc"
                    className={styles.viewAllLink}
                >
                    View All
                </Link>
            </div>

            {loading && (
                <div className={styles.loadingText}>Loading most recently added servers...</div>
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

export default function Home() {
    const { role } = useRole();
    const navigate = useNavigate();

    const [popular, setPopular] = useState([]);
    const [recent, setRecent] = useState([]);
    const [loadingPopular, setLoadingPopular] = useState(true);
    const [loadingRecent, setLoadingRecent] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const load = async () => {
            try {
                setLoadingPopular(true);
                setLoadingRecent(true);
                setError("");

                const popularRes = await fetch(`http://localhost:8000/api/mcp-submissions/popular?limit=6&role=${role}`);
                const recentRes = await fetch(`http://localhost:8000/api/mcp-submissions/recent?limit=6&role=${role}`);
                if (!popularRes.ok) throw new Error(`API error: ${popularRes.status}`);
                if (!recentRes.ok) throw new Error(`API error: ${recentRes.status}`);

                const popularData = await popularRes.json();
                const recentData = await recentRes.json();

                setPopular(popularData.map(mapApiToListing));
                setRecent(recentData.map(mapApiToListing));

            } catch (e) {
                setError(e?.message || "Failed to load listings.");
            } finally {
                setLoadingPopular(false);
                setLoadingRecent(false);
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

                    <SearchBar onQuery={(q) => navigate(`/catalog?q=${encodeURIComponent(q)}`)} />
                </div>

                <div className={styles.card}>
                    <PopularSection listings={popular} loading={loadingPopular} />
                </div>

                <div className={styles.card}>
                    <RecentSection listings={recent} loading={loadingRecent} />
                </div>

            </div>
            <Chatbot />
        </div>
    );
}
