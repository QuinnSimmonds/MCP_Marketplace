import React, { useEffect, useState, useCallback } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useRole } from "../../context/RoleContext";
import { ROLES } from "../../constants/roles";
import ListingCard from "../../components/ListingCard/ListingCard";
import SearchBar from "../../components/SearchBar/SearchBar";
import styles from "./catalog.module.css";

const MATURITY_LEVELS = ["Prototype", "Pilot", "Production"];

const TAGS = [
    "Analytics",
    "Automation",
    "Compliance",
    "Data Analysis",
    "Document Processing",
    "Onboarding",
    "Reporting",
    "Security",
    "Workflow",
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

const normalizeKey = (value) => (value ?? "").trim().toLowerCase();

const normalizeStatusValue = (value) => {
    if (!value) return "";

    const raw = String(value).trim();

    if (raw === "MCPStatus.pending_review") return "pending_review";
    if (raw === "MCPStatus.approved") return "approved";
    if (raw === "MCPStatus.rejected") return "rejected";

    return raw.toLowerCase();
};

const formatStatusLabel = (value) => {
    const normalized = normalizeStatusValue(value);

    if (normalized === "pending_review") return "Pending Review";
    if (normalized === "approved") return "Approved";
    if (normalized === "rejected") return "Rejected";

    return value;
};

const mapApiToListing = (m) => ({
    id: m.id,
    name: m.name ?? m.mcp_server_name ?? "Untitled MCP",
    description: m.description ?? "",
    status: m.status ?? "Pending",
    maturity: m.maturity ?? m.maturity_level ?? "MVP",
    category: m.category ?? "Uncategorized",
    tags: typeof m.tags === "string" && m.tags.trim()
        ? m.tags.split(",").map((s) => s.trim())
        : Array.isArray(m.tags) ? m.tags : [],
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
            <button
                type="button"
                className={styles.filterSectionHeader}
                onClick={() => setOpen((o) => !o)}
            >
                <span>{title}</span>
                <span className={styles.filterChevron}>{open ? "▲" : "▼"}</span>
            </button>
            {open && <div className={styles.filterSectionBody}>{children}</div>}
        </div>
    );
}

function Hero({ role, query, setQuery }) {
    return (
        <>

            <h1 className={styles.heroTitle}>
                MCP Server <span className={styles.heroAccent}>Catalog</span>
            </h1>

            <p className={styles.heroSubtitle}>
                {role === ROLES.AGENCY_USER
                    ? "Browse approved MCP servers available for federal reuse."
                    : "Browse, review, and manage all MCP server submissions."}
            </p>

            <div className={styles.heroSearch}>
                <SearchBar onQuery={setQuery} initialValue={query} />
            </div>
        </>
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

    const [filterOptions, setFilterOptions] = useState({
        categories: [],
        maturity_levels: [],
        statuses: [],
        agencies: [],
        tags: [],
    });

    const buildParams = useCallback(
        (overrides = {}) => {
            const params = new URLSearchParams({ role });

            const mergedFilters = {
                ...filters,
                ...overrides,
            };

            if (query) params.set("q", query);
            if (mergedFilters.category) params.set("category", mergedFilters.category);
            if (mergedFilters.maturity_level) params.set("maturity_level", mergedFilters.maturity_level);
            if (mergedFilters.status) params.set("status", mergedFilters.status);
            if (mergedFilters.agency) params.set("agency", mergedFilters.agency);
            if (mergedFilters.tags) params.set("tags", mergedFilters.tags);

            return params;
        },
        [role, query, filters]
    );

    useEffect(() => {
        const load = async () => {
            try {
                setLoading(true);
                setError("");

                const params = buildParams();

                if (sort.sort_by) {
                    params.set("sort_by", sort.sort_by);
                    params.set("sort_order", sort.sort_order);
                }

                const res = await fetch(
                    `http://localhost:8000/api/mcp-submissions/?${params.toString()}`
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
    }, [buildParams, sort]);

    useEffect(() => {
        const loadFilterOptions = async () => {
            try {
                const [categoryRes, maturityRes, statusRes, agencyRes, tagsRes] =
                    await Promise.all([
                        fetch(
                            `http://localhost:8000/api/mcp-submissions/filter-options?${buildParams({
                                category: "",
                            }).toString()}`
                        ),
                        fetch(
                            `http://localhost:8000/api/mcp-submissions/filter-options?${buildParams({
                                maturity_level: "",
                            }).toString()}`
                        ),
                        fetch(
                            `http://localhost:8000/api/mcp-submissions/filter-options?${buildParams({
                                status: "",
                            }).toString()}`
                        ),
                        fetch(
                            `http://localhost:8000/api/mcp-submissions/filter-options?${buildParams({
                                agency: "",
                            }).toString()}`
                        ),
                        fetch(
                            `http://localhost:8000/api/mcp-submissions/filter-options?${buildParams({
                                tags: "",
                            }).toString()}`
                        ),
                    ]);

                if (
                    !categoryRes.ok ||
                    !maturityRes.ok ||
                    !statusRes.ok ||
                    !agencyRes.ok ||
                    !tagsRes.ok
                ) {
                    throw new Error("Failed to load filter options.");
                }

                const [
                    categoryData,
                    maturityData,
                    statusData,
                    agencyData,
                    tagsData,
                ] = await Promise.all([
                    categoryRes.json(),
                    maturityRes.json(),
                    statusRes.json(),
                    agencyRes.json(),
                    tagsRes.json(),
                ]);

                setFilterOptions({
                    categories: categoryData.categories ?? [],
                    maturity_levels: maturityData.maturity_levels ?? [],
                    statuses: statusData.statuses ?? [],
                    agencies: agencyData.agencies ?? [],
                    tags: tagsData.tags ?? [],
                });
            } catch (e) {
                console.error("Filter options error:", e);
            }
        };

        loadFilterOptions();
    }, [buildParams]);

    const handleFilterChange = useCallback((key, value) => {
        setFilters((prev) => ({ ...prev, [key]: value }));
    }, []);

    const isReviewer = role === ROLES.SECURITY_REVIEWER;
    const activeFilterCount = Object.values(filters).filter(Boolean).length;

    const maturityCountMap = Object.fromEntries(
        filterOptions.maturity_levels.map((option) => [option.value, option.count])
    );

    const tagCountMap = Object.fromEntries(
        filterOptions.tags.map((option) => [normalizeKey(option.value), option.count])
    );

    return (
        <div className={styles.page}>
            <div className={styles.heroCard}>
                <div className={styles.heroInner}>
                    <Hero role={role} query={query} setQuery={setQuery} />
                </div>
            </div>

            <div className={styles.container}>
                <div className={styles.layout}>
                    <aside className={styles.sidebar}>
                        <div className={styles.sidebarHeader}>
                            <span className={styles.sidebarTitle}>Filters</span>
                            {activeFilterCount > 0 && (
                                <button
                                    type="button"
                                    className={styles.clearFilters}
                                    onClick={() =>
                                        setFilters({
                                            category: "",
                                            maturity_level: "",
                                            status: "",
                                            agency: "",
                                            tags: "",
                                        })
                                    }
                                >
                                    Clear all ({activeFilterCount})
                                </button>
                            )}
                        </div>

                        <FilterSection title="Category">
                            <select
                                className={styles.sidebarSelect}
                                value={filters.category}
                                onChange={(e) =>
                                    handleFilterChange("category", e.target.value)
                                }
                            >
                                <option value="">All</option>
                                {filterOptions.categories.map((option) => (
                                    <option key={option.value} value={option.value}>
                                        {option.value} ({option.count})
                                    </option>
                                ))}
                            </select>
                        </FilterSection>

                        <FilterSection title="Maturity Level">
                            <select
                                className={styles.sidebarSelect}
                                value={filters.maturity_level}
                                onChange={(e) =>
                                    handleFilterChange("maturity_level", e.target.value)
                                }
                            >
                                <option value="">All</option>
                                {MATURITY_LEVELS.map((level) => (
                                    <option key={level} value={level}>
                                        {level} ({maturityCountMap[level] ?? 0})
                                    </option>
                                ))}
                            </select>
                        </FilterSection>

                        {isReviewer && (
                            <FilterSection title="Approval Status">
                                <select
                                    className={styles.sidebarSelect}
                                    value={filters.status}
                                    onChange={(e) =>
                                        handleFilterChange("status", e.target.value)
                                    }
                                >
                                    <option value="">All</option>
                                    {filterOptions.statuses.map((option) => {
                                        const normalizedValue = normalizeStatusValue(
                                            option.value
                                        );

                                        return (
                                            <option
                                                key={option.value}
                                                value={normalizedValue}
                                            >
                                                {formatStatusLabel(option.value)} (
                                                {option.count})
                                            </option>
                                        );
                                    })}
                                </select>
                            </FilterSection>
                        )}

                        <FilterSection title="Agency">
                            <select
                                className={styles.sidebarSelect}
                                value={filters.agency}
                                onChange={(e) =>
                                    handleFilterChange("agency", e.target.value)
                                }
                            >
                                <option value="">All</option>
                                {filterOptions.agencies.map((option) => (
                                    <option key={option.value} value={option.value}>
                                        {option.value} ({option.count})
                                    </option>
                                ))}
                            </select>
                        </FilterSection>

                        <FilterSection title="Tags">
                            <select
                                className={styles.sidebarSelect}
                                value={filters.tags}
                                onChange={(e) =>
                                    handleFilterChange("tags", e.target.value)
                                }
                            >
                                <option value="">All</option>
                                {TAGS.map((tag) => (
                                    <option key={tag} value={tag}>
                                        {tag} ({tagCountMap[normalizeKey(tag)] ?? 0})
                                    </option>
                                ))}
                            </select>
                        </FilterSection>
                    </aside>

                    <div className={styles.main}>
                        <div className={styles.resultsHeader}>
                            <span className={styles.catalogCount}>
                                {loading
                                    ? "Loading..."
                                    : `${listings.length} result${
                                          listings.length !== 1 ? "s" : ""
                                      }`}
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
                                                e.target.value === "popularity" ||
                                                e.target.value === "created_at"
                                                    ? "asc"
                                                    : "desc",
                                        })
                                    }
                                >
                                    <option value="">Default</option>
                                    {SORT_FIELDS.map((f) => (
                                        <option key={f.value} value={f.value}>
                                            {f.label}
                                        </option>
                                    ))}
                                </select>

                                <button
                                    type="button"
                                    className={`${styles.orderToggle} ${
                                        sort.sort_order === "desc"
                                            ? styles.orderToggleActive
                                            : ""
                                    }`}
                                    onClick={() =>
                                        setSort((s) => ({
                                            ...s,
                                            sort_order:
                                                s.sort_order === "asc"
                                                    ? "desc"
                                                    : "asc",
                                        }))
                                    }
                                    disabled={!sort.sort_by}
                                >
                                    {sort.sort_order === "asc" ? "↑ Asc" : "↓ Desc"}
                                </button>
                            </div>
                        </div>

                        <div className={styles.card}>
                            {loading && (
                                <div className={styles.loading}>
                                    Loading MCP servers...
                                </div>
                            )}

                            {error && <div className={styles.error}>{error}</div>}

                            {!loading && !error && listings.length === 0 && (
                                <div className={styles.empty}>
                                    No MCP servers found.
                                </div>
                            )}

                            {!loading && !error && listings.length > 0 && (
                                <div className={styles.grid}>
                                    {listings.map((item) => (
                                        <Link
                                            key={item.id}
                                            to={`/mcp/${item.id}`}
                                            style={{
                                                textDecoration: "none",
                                                color: "inherit",
                                            }}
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