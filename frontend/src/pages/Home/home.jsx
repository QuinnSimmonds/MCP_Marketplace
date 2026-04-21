import { Link, useNavigate } from "react-router-dom";
import React, { useEffect, useState } from "react";
import { useRole } from "../../context/RoleContext";
import { ROLES } from "../../constants/roles";
import ListingCard from "../../components/ListingCard/ListingCard";
import Chatbot from "../../components/Chatbot/Chatbot.jsx";
import SearchBar from "../../components/SearchBar/SearchBar";
import styles from "./home.module.css";

const FAQ_ITEMS = [
    {
        question: "What is MCP (Model Context Protocol)?",
        answer: "MCP is an open standard developed by Anthropic that defines how AI models communicate with external tools, data sources, and services. It provides a universal interface so any AI client can interact with any MCP-compatible server."
    },
    {
        question: "How does MCP work?",
        answer: "MCP uses a client-server architecture. An MCP client (e.g., an AI assistant) connects to an MCP server that exposes capabilities — such as querying a database or calling an API — through a standardized protocol over JSON-RPC."
    },
    {
        question: "What can MCP servers do?",
        answer: "MCP servers can expose tools (executable functions), resources (data like files or database records), and prompts (reusable templates). This lets AI models read live data, trigger actions, and integrate with virtually any system."
    },
    {
        question: "Who uses MCP?",
        answer: "MCP is used by AI developers, federal agencies, and enterprises that want to extend AI assistants with real-world capabilities. This marketplace specifically serves federal agencies looking to discover and share MCP servers for government use cases."
    },
    {
        question: "How do I install an MCP server?",
        answer: "Each server's detail page includes setup instructions and links to its GitHub repository. Generally, you configure your MCP client (e.g., Claude Desktop) to point to the server's endpoint or run it locally using the provided installation steps."
    },
    {
        question: "Is MCP secure?",
        answer: "Security depends on the implementation. Agencies should evaluate MCP servers against the NIST Risk Information Framework (RIF) guidelines, ensuring proper access controls, input validation, and audit logging are in place before deploying in a federal environment."
    },
    {
        question: "What's the difference between MCP and regular APIs?",
        answer: "Traditional APIs require custom integration code per service. MCP provides a single, standardized protocol so any compliant AI client can connect to any MCP server without bespoke adapters — similar to how USB-C standardizes device connectivity."
    },
    {
        question: "Can I build my own MCP server?",
        answer: "Yes. MCP is an open protocol with official SDKs for Python, TypeScript, and other languages. Agencies can build and submit custom MCP servers to this marketplace for federal reuse."
    }
];

function FAQItem({ question, answer }) {
    const [open, setOpen] = useState(false);
    return (
        <div className={styles.faqItem}>
            <button className={styles.faqQuestion} onClick={() => setOpen((o) => !o)}>
                <span>{question}</span>
                <span className={styles.faqChevron}>{open ? "▲" : "▼"}</span>
            </button>
            {open && <p className={styles.faqAnswer}>{answer}</p>}
        </div>
    );
}

function FAQSection() {
    return (
        <div className={styles.faqSection}>
            <div className={styles.catalogHeader}>
                <h2 className={styles.catalogTitle}>Frequently Asked Questions</h2>
            </div>
            {FAQ_ITEMS.map((item) => (
                <FAQItem key={item.question} question={item.question} answer={item.answer} />
            ))}
        </div>
    );
}

function Hero({ role }) {
    return (
        <>
            <div className={styles.heroEyebrow}>Federal Government Resource</div>
            <div className={styles.heroTitle}>
                Federal <span className={styles.heroAccent}>MCP</span> Server Marketplace
            </div>
            <div className={styles.heroSubtitle}>
                {role === ROLES.AGENCY_USER
                    ? "Discover, evaluate, and submit Model Context Protocol servers for federal reuse."
                    : "Review and certify submitted MCP servers for security compliance."}
            </div>
        </>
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
    tags: typeof m.tags === "string" && m.tags.trim()
        ? m.tags.split(",").map(s => s.trim())
        : Array.isArray(m.tags) ? m.tags : [],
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

                const popularRes = await fetch(
                    `http://localhost:8000/api/mcp-submissions/?sort_by=popularity&sort_order=desc&role=${role}`
                );
                const recentRes = await fetch(`http://localhost:8000/api/mcp-submissions/recent?limit=6&role=${role}`);
                if (!popularRes.ok) throw new Error(`API error: ${popularRes.status}`);
                if (!recentRes.ok) throw new Error(`API error: ${recentRes.status}`);

                const popularData = await popularRes.json();
                const recentData = await recentRes.json();

                setPopular(popularData.slice(0, 6).map(mapApiToListing));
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
            <div className={styles.heroCard}>
                <div className={styles.heroInner}>
                    <Hero role={role} />

                    {error && (
                        <div style={{ color: "#f87171", marginTop: 12, textAlign: "center" }}>{error}</div>
                    )}

                    <SearchBar onQuery={(q) => navigate(`/catalog?q=${encodeURIComponent(q)}`)} />
                </div>
            </div>

            <div className={styles.container}>
                <div className={styles.card}>
                    <PopularSection listings={popular} loading={loadingPopular} />
                </div>

                <div className={styles.card}>
                    <RecentSection listings={recent} loading={loadingRecent} />
                </div>

                <div className={styles.card}>
                    <FAQSection />
                </div>
            </div>
        </div>
    );
}
