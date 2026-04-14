import React, { useEffect, useRef, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useRole } from "../../context/RoleContext";
import { trackEvent } from "../../utils/analytics";
import { ROLES } from "../../constants/roles";
import Button from "../../components/Button/Button";
import styles from "./mcp_display.module.css";
import Chatbot from "../../components/Chatbot/Chatbot.jsx";
import UsageTrendsChart from "../../components/UsageTrendsChart/UsageTrendsChart.jsx";

function Pill({ children, className }) {
    return <span className={`${styles.pill} ${className || ""}`}>{children}</span>;
}

function formatStatus(status) {
    return status.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase());
}

function statusClass(status) {
    const s = status.toLowerCase();
    if (s === "approved") return styles.approvedPill;
    if (s === "rejected") return styles.rejectedPill;
    if (s === "pending_review") return styles.pendingPill;
    return "";
}

function maturityClass(maturity) {
    const m = maturity?.toLowerCase();
    if (m === "production") return styles.productionPill;
    if (m === "pilot") return styles.pilotPill;
    if (m === "prototype") return styles.prototypePill;
    return "";
}

function mapApiToListing(m) {
    return {
        id:              m.id,
        name:            m.name            ?? m.mcp_server_name  ?? "Untitled MCP",
        description:     m.description     ?? "",
        status:          m.status          ?? "Pending",
        maturity:        m.maturity        ?? m.maturity_level   ?? "MVP",
        category:        m.category        ?? "Uncategorized",
        businessPurpose: m.businessPurpose ?? m.business_purpose ?? "",
        githubUrl:       m.githubUrl       ?? m.github_url       ?? "",
        createdAt:       m.createdAt       ?? m.created_at       ?? "",

        tags: Array.isArray(m.tags)
            ? m.tags
            : typeof m.tags === "string" && m.tags.trim()
                ? m.tags.split(",").map((s) => s.trim())
                : [],

        agencies: Array.isArray(m.agencies)
            ? m.agencies
            : typeof m.agencies === "string" && m.agencies.trim()
                ? m.agencies.split(",").map((s) => s.trim())
                : [],
    };
}

export default function McpDisplay() {
    const { id } = useParams();
    const { role } = useRole();
    const navigate = useNavigate();

    const [listing, setListing] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError]     = useState("");
    const hasTrackedView = useRef(false);

    useEffect(() => {
        if (hasTrackedView.current) return;
        hasTrackedView.current = true;

        const key = `viewed_mcp_${id}`;
        if (!sessionStorage.getItem(key)) {
            trackEvent(Number(id), "SERVER_VIEW", role);
            sessionStorage.setItem(key, "1");
        }
    }, [id, role]);

    useEffect(() => {
        const load = async () => {
            try {
                setLoading(true);
                setError("");

                const res = await fetch(`http://localhost:8000/api/mcp-submissions/?role=${role}`);
                if (!res.ok) throw new Error(`API error: ${res.status}`);

                const data = await res.json();
                const match = data.find((m) => String(m.id) === String(id));
                if (!match) throw new Error("Listing not found.");
                setListing(mapApiToListing(match));
            } catch (e) {
                setError(e?.message || "Failed to load listing.");
            } finally {
                setLoading(false);
            }
        };

        load();
    }, [id, role]);

    if (loading) return <div className={styles.page}><div className={styles.container}>Loading...</div></div>;
    if (error)   return <div className={styles.page}><div className={styles.container} style={{ color: "crimson" }}>{error}</div></div>;
    if (!listing) return <div className={styles.page}><div className={styles.container}>Listing not found.</div></div>;

    const isApproved = listing.status.toLowerCase() === "approved";

    return (
        <div className={styles.page}>
            <div className={styles.container}>

                <Link to="/catalog" className={styles.backLink}>← Back to Catalog</Link>

                {/* Header */}
                <div className={styles.header}>
                    <div>
                        <div className={styles.titleRow}>
                            <h1 className={styles.name}>
                                {listing.name}
                                {isApproved && <span className={styles.checkmark}>✓</span>}
                            </h1>
                            {role === ROLES.SECURITY_REVIEWER && (
                                <Button variant="danger" onClick={() => navigate(`/security-review/${id}`)}>
                                    Review
                                </Button>
                            )}
                        </div>
                        <p className={styles.description}>{listing.description}</p>
                        <div className={styles.metaRow}>
                            <span className={styles.metaLabel}>Date Added:</span>
                            <span className={styles.metaValue}>
                                {new Date(listing.createdAt).toLocaleDateString("en-US", {
                                    year: "numeric",
                                    month: "short",
                                    day: "numeric",
                                })}
                            </span>
                        </div>
                    </div>
                    <div className={styles.pills}>
                        <Pill className={statusClass(listing.status)}>
                            {isApproved ? "Approved" : formatStatus(listing.status)}
                        </Pill>
                        <Pill className={maturityClass(listing.maturity)}>{listing.maturity}</Pill>
                    </div>
                </div>

                {/* Details */}
                <div className={styles.section}>

                    <div className={styles.field}>
                        <span className={styles.label}>Category</span>
                        <div><Pill>{listing.category}</Pill></div>
                    </div>

                    {listing.businessPurpose && (
                        <div className={styles.field}>
                            <span className={styles.label}>Business Purpose</span>
                            <span className={styles.value}>{listing.businessPurpose}</span>
                        </div>
                    )}

                    {listing.githubUrl && (
                        <div className={styles.field}>
                            <span className={styles.label}>GitHub</span>
                            <a
                                href={listing.githubUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={styles.link}
                                onClick={() => trackEvent(Number(listing.id), "GITHUB_CLICK", role)}
                            >
                                {listing.githubUrl}
                            </a>
                        </div>
                    )}

                    {listing.agencies.length > 0 && (
                        <div className={styles.field}>
                            <span className={styles.label}>Agencies</span>
                            <div className={styles.pillRow}>
                                {listing.agencies.map((agency) => (
                                    <Pill key={agency}>{agency}</Pill>
                                ))}
                            </div>
                        </div>
                    )}

                    {listing.tags.length > 0 && (
                        <div className={styles.field}>
                            <span className={styles.label}>Tags</span>
                            <div className={styles.pillRow}>
                                {listing.tags.map((tag) => (
                                    <Pill key={tag}>{tag}</Pill>
                                ))}
                            </div>
                        </div>
                    )}

                </div>

                <div className={styles.chartRow}>
                    <UsageTrendsChart
                        serverId={Number(id)}
                        eventType="GITHUB_CLICK"
                        title="GitHub Repository Visits"
                        lineColor="#2563eb"
                        dataLabel="Clicks"
                    />
                    <UsageTrendsChart
                        serverId={Number(id)}
                        eventType="SERVER_VIEW"
                        title="Server Page Visits"
                        lineColor="#15803d"
                        dataLabel="Views"
                    />
                </div>
            </div>
        </div>
    );
}
