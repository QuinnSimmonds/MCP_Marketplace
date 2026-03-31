import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useRole } from "../../context/RoleContext";
import { ROLES } from "../../constants/roles";
import ListingCard from "../../components/ListingCard/ListingCard";
import styles from "./catalog.module.css";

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
            ? m.agencies.split(",").map((s) => s.trim())
            : [],
});

export default function Catalog() {
    const { role } = useRole();

    const [listings, setListings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const load = async () => {
            try {
                setLoading(true);
                setError("");

                const res = await fetch(
                    `http://localhost:8000/api/mcp-submissions/?role=${role}`
                );
                if (!res.ok) throw new Error(`API error: ${res.status}`);

                const data = await res.json();
                setListings(data.map(mapApiToListing));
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
                    <div className={styles.pageTitle}>MCP Server Catalog</div>
                    <div className={styles.pageSubtitle}>
                        {role === ROLES.AGENCY_USER
                            ? "Showing approved MCP servers available for federal reuse."
                            : "Showing all MCP servers including pending and rejected submissions."}
                    </div>

                    {/* Search bar placeholder — Gabriel will add search component here */}
                    <div className={styles.searchArea}></div>

                    <div className={styles.catalogSection}>
                        <div className={styles.catalogHeader}>
                            <h2 className={styles.catalogTitle}>Results</h2>
                            <span className={styles.catalogCount}>
                                {loading ? "Loading..." : `Showing ${listings.length}`}
                            </span>
                        </div>

                        {loading && (
                            <div className={styles.loading}>Loading MCP servers...</div>
                        )}

                        {error && (
                            <div className={styles.error}>{error}</div>
                        )}

                        {!loading && !error && listings.length === 0 && (
                            <div className={styles.empty}>No MCP servers found.</div>
                        )}

                        {!loading && !error && listings.length > 0 && (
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
                </div>
            </div>
        </div>
    );
}
