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

function Catalog({ listings, loading, error }) {
    return (
        <div className={styles.catalogSection}>
            <div className={styles.catalogHeader}>
                <h2 className={styles.catalogTitle}>MCP Server Catalog</h2>
                <span className={styles.catalogCount}>
                    {loading ? "Loading..." : `Showing ${listings.length}`}
                </span>
            </div>

            {
                error &&
                <div
                    style={{color: "crimson"}}
                >
                    {error}
                </div>
            }

            <div className={styles.grid}>
                {listings.map((item) => (
                    <Link 
                        key={item.id}
                        to={`/mcp/${item.id}`}
                        style={{ textDecoration: "none", color: "inherit" }}
                    >

                        <ListingCard  item={item} />
                    </Link>
                ))}
            </div>
        </div>
    );
}

export default function Home() {
    const { role } = useRole();

    const [listings, setListings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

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

    useEffect(() => {
      const load = async () => {
        try {
          setLoading(true);
          setError("");

          const res = await fetch(`http://localhost:8000/api/mcp-submissions/?role=${role}`);
          if (!res.ok) throw new Error(`API error: ${res.status}`);

          const data = await res.json();
          setListings(data.map(mapApiToListing));
        }

        catch (e) {
          setError(e?.message || "Failed to load listings.");
        }
        finally {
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
                    <SearchBar onQuery={() => {}} />
                    <Catalog listings={listings} loading={loading} error={error} />
                </div>
            </div>
            <Chatbot />
        </div>
    );
}
