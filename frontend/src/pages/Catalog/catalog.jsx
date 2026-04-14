import React, { useEffect, useState, useCallback } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useRole } from "../../context/RoleContext";
import { ROLES } from "../../constants/roles";
import ListingCard from "../../components/ListingCard/ListingCard";
import SearchBar from "../../components/SearchBar/SearchBar";
import styles from "./catalog.module.css";

const CATEGORIES = [
    "Records Management / FOIA",
    "Case Management",
    "Workflow Automation",
    "Document Processing / OCR",
    "Knowledge Retrieval / Search",
    "Data Integration / ETL",
    "Data management",
    "Analytics / Reporting",
    "Monitoring / Alerting",
    "Security / Compliance",
    "Identity / Access Support",
    "Customer Support / Public Interaction",
    "Internal Operations Support",
    "Research / Decision Support",
    "Geospatial / Mapping",
    "Scientific / Engineering Support",
    "Other",
];

const MATURITY_LEVELS = ["Prototype", "Pilot", "Production"];

const AGENCIES = [
    "CISA", "DHS", "DoD", "DOE", "DOJ", "DOS",
    "EPA", "FDA", "GSA", "HHS", "OMB", "OPM", "Treasury",
];

const TAGS = [
    "Analytics", "Automation", "Compliance", "Data Analysis",
    "Document Processing", "Onboarding", "Reporting", "Security", "Workflow",
];

const STATUS_OPTIONS = [
    { value: "pending_review", label: "Pending Review" },
    { value: "approved", label: "Approved" },
    { value: "rejected", label: "Rejected" },
];

const SORT_FIELDS = [
    { value: "popularity", label: "Most Popular" },
    { value: "created_at", label: "Date Added" },
    { value: "name", label: "Name" },
    { value: "maturity_level", label: "Maturity Level" },
    { value: "category", label: "Category" },
    { value: "status", label: "Status" },
    { value: "agencies", label: "Agency" },
];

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
    created_at: m.created_at,
});

function FilterSection({ title, children }) {
    const [open, setOpen] = useState(true);
    return (
        <div className={styles.filterSection}>
            <button className={styles.filterSectionHeader} onClick={() => setOpen((o) => !o)}>
                <span>{title}</span>
                <span className={styles.filterChevron}>{open ? "▲" : "▼"}</span>
            </button>
            {open && <div className={styles.filterSectionBody}>{children}</div>}
        </div>
    );
}

export default function Catalog() {
    const { role } = useRole();
    const [searchParams] = useSearchParams();

    const [listings, setListings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [query, setQuery] = useState(() => searchParams.get("q") ?? "");
    const [filters, setFilters] = useState({
        category: "",
        maturity_level: "",
        status: "",
        agency: "",
        tags: "",
    });

    const [sort, setSort] = useState({
        sort_by: searchParams.get("sort_by") ?? "",
        sort_order: searchParams.get("sort_order") ?? "asc",
    });

    useEffect(() => {
        const load = async () => {
            try {
                setLoading(true);
                setError("");

                const params = new URLSearchParams({ role });
                if (query) params.set("q", query);
                if (filters.category) params.set("category", filters.category);
                if (filters.maturity_level) params.set("maturity_level", filters.maturity_level);
                if (filters.status) params.set("status", filters.status);
                if (filters.agency) params.set("agency", filters.agency);
                if (filters.tags) params.set("tags", filters.tags);
                if (sort.sort_by) {
                    params.set("sort_by", sort.sort_by);
                    params.set("sort_order", sort.sort_order);
                }

                const res = await fetch(
                    `http://localhost:8000/api/mcp-submissions/?${params}`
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
    }, [role, query, filters, sort]);

    const handleFilterChange = useCallback((key, value) => {
        setFilters((prev) => ({ ...prev, [key]: value }));
    }, []);

    const isReviewer = role === ROLES.SECURITY_REVIEWER;
    const activeFilterCount = Object.values(filters).filter(Boolean).length;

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

                    <div className={styles.searchArea}>
                        <SearchBar onQuery={setQuery} initialValue={query} light />
                    </div>
                </div>

                <div className={styles.layout}>
                    {/* Left: Filter sidebar */}
                    <aside className={styles.sidebar}>
                        <div className={styles.sidebarHeader}>
                            <span className={styles.sidebarTitle}>Filters</span>
                            {activeFilterCount > 0 && (
                                <button
                                    className={styles.clearFilters}
                                    onClick={() => setFilters({ category: "", maturity_level: "", status: "", agency: "", tags: "" })}
                                >
                                    Clear all ({activeFilterCount})
                                </button>
                            )}
                        </div>

                        <FilterSection title="Category">
                            <select
                                className={styles.sidebarSelect}
                                value={filters.category}
                                onChange={(e) => handleFilterChange("category", e.target.value)}
                            >
                                <option value="">All</option>
                                {CATEGORIES.map((p) => (
                                    <option key={p} value={p}>{p}</option>
                                ))}
                            </select>
                        </FilterSection>

                        <FilterSection title="Maturity Level">
                            <select
                                className={styles.sidebarSelect}
                                value={filters.maturity_level}
                                onChange={(e) => handleFilterChange("maturity_level", e.target.value)}
                            >
                                <option value="">All</option>
                                {MATURITY_LEVELS.map((level) => (
                                    <option key={level} value={level}>{level}</option>
                                ))}
                            </select>
                        </FilterSection>

                        {isReviewer && (
                            <FilterSection title="Approval Status">
                                <select
                                    className={styles.sidebarSelect}
                                    value={filters.status}
                                    onChange={(e) => handleFilterChange("status", e.target.value)}
                                >
                                    <option value="">All</option>
                                    {STATUS_OPTIONS.map((opt) => (
                                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                                    ))}
                                </select>
                            </FilterSection>
                        )}

                        <FilterSection title="Agency">
                            <select
                                className={styles.sidebarSelect}
                                value={filters.agency}
                                onChange={(e) => handleFilterChange("agency", e.target.value)}
                            >
                                <option value="">All</option>
                                {AGENCIES.map((a) => (
                                    <option key={a} value={a}>{a}</option>
                                ))}
                            </select>
                        </FilterSection>

                        <FilterSection title="Tags">
                            <select
                                className={styles.sidebarSelect}
                                value={filters.tags}
                                onChange={(e) => handleFilterChange("tags", e.target.value)}
                            >
                                <option value="">All</option>
                                {TAGS.map((t) => (
                                    <option key={t} value={t}>{t}</option>
                                ))}
                            </select>
                        </FilterSection>
                    </aside>

                    {/* Right: Sort + Results */}
                    <div className={styles.main}>
                        <div className={styles.resultsHeader}>
                            <span className={styles.catalogCount}>
                                {loading ? "Loading..." : `${listings.length} result${listings.length !== 1 ? "s" : ""}`}
                            </span>
                            <div className={styles.sortBar}>
                                <span className={styles.sortLabel}>Sort by:</span>
                                <select
                                    className={styles.sortSelect}
                                    value={sort.sort_by}
                                    onChange={(e) =>
                                        setSort({
                                            sort_by: e.target.value,
                                            sort_order:
                                                e.target.value === "popularity" || e.target.value === "created_at"
                                                    ? "asc"
                                                    : "desc",
                                        })
                                    }
                                >
                                    <option value="">Default</option>
                                    {SORT_FIELDS.map((f) => (
                                        <option key={f.value} value={f.value}>{f.label}</option>
                                    ))}
                                </select>
                                <button
                                    className={`${styles.orderToggle} ${sort.sort_order === "desc" ? styles.orderToggleActive : ""}`}
                                    onClick={() => setSort((s) => ({ ...s, sort_order: s.sort_order === "asc" ? "desc" : "asc" }))}
                                    disabled={!sort.sort_by}
                                >
                                    {sort.sort_order === "asc" ? "↑ Asc" : "↓ Desc"}
                                </button>
                            </div>
                        </div>

                        <div className={styles.card}>
                        {loading && <div className={styles.loading}>Loading MCP servers...</div>}
                        {error && <div className={styles.error}>{error}</div>}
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
        </div>
    );
}
