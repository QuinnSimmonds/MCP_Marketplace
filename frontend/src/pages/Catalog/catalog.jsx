import React, { useEffect, useState, useCallback } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useRole } from "../../context/RoleContext";
import { ROLES } from "../../constants/roles";
import ListingCard from "../../components/ListingCard/ListingCard";
import SearchBar from "../../components/SearchBar/SearchBar";
import styles from "./catalog.module.css";

const MATURITY_LEVELS = ["Prototype", "Pilot", "Production"];

const normalizeKey = (value) => (value ?? "").trim().toLowerCase();

const AGENCY_ABBREVIATIONS = {
    [normalizeKey("Department of Agriculture")]: "USDA",
    [normalizeKey("Department of Commerce")]: "DOC",
    [normalizeKey("Department of Defense")]: "DOD",
    [normalizeKey("Department of Education")]: "ED",
    [normalizeKey("Department of Energy")]: "DOE",
    [normalizeKey("Department of Health and Human Services")]: "HHS",
    [normalizeKey("Department of Homeland Security")]: "DHS",
    [normalizeKey("Department of Housing and Urban Development")]: "HUD",
    [normalizeKey("Department of the Interior")]: "DOI",
    [normalizeKey("Department of Justice")]: "DOJ",
    [normalizeKey("Department of Labor")]: "DOL",
    [normalizeKey("Department of State")]: "DOS",
    [normalizeKey("Department of Transportation")]: "DOT",
    [normalizeKey("Department of the Treasury")]: "TREAS",
    [normalizeKey("Department of Veterans Affairs")]: "VA",
    [normalizeKey("Environmental Protection Agency")]: "EPA",
    [normalizeKey("Federal Communications Commission")]: "FCC",
    [normalizeKey("General Services Administration")]: "GSA",
    [normalizeKey("National Aeronautics and Space Administration")]: "NASA",
    [normalizeKey("National Science Foundation")]: "NSF",
    [normalizeKey("Nuclear Regulatory Commission")]: "NRC",
    [normalizeKey("Office of Personnel Management")]: "OPM",
    [normalizeKey("Small Business Administration")]: "SBA",
    [normalizeKey("Social Security Administration")]: "SSA",
    [normalizeKey("U.S. Agency of International Development")]: "USAID",
    [normalizeKey("United States Agency for International Development")]: "USAID",
    [normalizeKey("STATE")]: "DOS",
    [normalizeKey("TREAS")]: "TREAS",
    [normalizeKey("Treasury")]: "TREAS",
};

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

const normalizeAgencyValue = (value) => {
    const raw = String(value ?? "").trim();

    if (!raw) return "";

    const mappedValue = AGENCY_ABBREVIATIONS[normalizeKey(raw)];
    if (mappedValue) return mappedValue;

    const abbreviationMatch = raw.match(/\(([^)]+)\)\s*$/);
    if (abbreviationMatch) {
        const abbreviation = abbreviationMatch[1].trim();
        const mappedAbbreviation =
            AGENCY_ABBREVIATIONS[normalizeKey(abbreviation)];

        if (mappedAbbreviation) return mappedAbbreviation;
        if (/^[A-Za-z.]{2,10}$/.test(abbreviation)) {
            return abbreviation.replace(/\./g, "").toUpperCase();
        }
    }

    if (/^[A-Za-z.]{2,10}$/.test(raw)) {
        return raw.replace(/\./g, "").toUpperCase();
    }

    return raw;
};

const buildAgencyOptions = (items) => {
    const counts = new Map();

    items.forEach((item) => {
        const seenAgencies = new Set();

        (item.agencies ?? []).forEach((agency) => {
            const normalizedAgency = normalizeAgencyValue(agency);

            if (!normalizedAgency || seenAgencies.has(normalizedAgency)) return;

            seenAgencies.add(normalizedAgency);
            counts.set(
                normalizedAgency,
                (counts.get(normalizedAgency) ?? 0) + 1
            );
        });
    });

    return Array.from(counts.entries())
        .map(([value, count]) => ({ value, count }))
        .sort((a, b) => a.value.localeCompare(b.value));
};

const matchesSelectedAgency = (item, selectedAgency) => {
    if (!selectedAgency) return true;

    return (item.agencies ?? []).some(
        (agency) => normalizeAgencyValue(agency) === selectedAgency
    );
};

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

    const buildServerParams = useCallback(
        (overrides = {}) => {
            const params = new URLSearchParams({ role });
            const mergedFilters = {
                category: filters.category,
                maturity_level: filters.maturity_level,
                status: filters.status,
                tags: filters.tags,
                ...overrides,
            };

            if (query) params.set("q", query);
            if (mergedFilters.category) params.set("category", mergedFilters.category);
            if (mergedFilters.maturity_level) params.set("maturity_level", mergedFilters.maturity_level);
            if (mergedFilters.status) params.set("status", mergedFilters.status);
            if (mergedFilters.tags) params.set("tags", mergedFilters.tags);

            return params;
        },
        [role, query, filters.category, filters.maturity_level, filters.status, filters.tags]
    );

    useEffect(() => {
        const load = async () => {
            try {
                setLoading(true);
                setError("");

                const params = buildServerParams();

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
    }, [buildServerParams, sort]);

    useEffect(() => {
        const loadFilterOptions = async () => {
            try {
                const [categoryRes, maturityRes, statusRes, tagsRes] =
                    await Promise.all([
                        fetch(
                            `http://localhost:8000/api/mcp-submissions/filter-options?${buildServerParams({
                                category: "",
                            }).toString()}`
                        ),
                        fetch(
                            `http://localhost:8000/api/mcp-submissions/filter-options?${buildServerParams({
                                maturity_level: "",
                            }).toString()}`
                        ),
                        fetch(
                            `http://localhost:8000/api/mcp-submissions/filter-options?${buildServerParams({
                                status: "",
                            }).toString()}`
                        ),
                        fetch(
                            `http://localhost:8000/api/mcp-submissions/filter-options?${buildServerParams({
                                tags: "",
                            }).toString()}`
                        ),
                    ]);

                if (
                    !categoryRes.ok ||
                    !maturityRes.ok ||
                    !statusRes.ok ||
                    !tagsRes.ok
                ) {
                    throw new Error("Failed to load filter options.");
                }

                const [
                    categoryData,
                    maturityData,
                    statusData,
                    tagsData,
                ] = await Promise.all([
                    categoryRes.json(),
                    maturityRes.json(),
                    statusRes.json(),
                    tagsRes.json(),
                ]);

                setFilterOptions({
                    categories: categoryData.categories ?? [],
                    maturity_levels: maturityData.maturity_levels ?? [],
                    statuses: statusData.statuses ?? [],
                    agencies: [],
                    tags: tagsData.tags ?? [],
                });
            } catch (e) {
                console.error("Filter options error:", e);
            }
        };

        loadFilterOptions();
    }, [buildServerParams]);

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

    const agencyOptions = buildAgencyOptions(listings);
    const visibleListings = listings.filter((item) =>
        matchesSelectedAgency(item, filters.agency)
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
                                {agencyOptions.map((option) => (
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
                                    : `${visibleListings.length} result${
                                          visibleListings.length !== 1 ? "s" : ""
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

                            {!loading && !error && visibleListings.length === 0 && (
                                <div className={styles.empty}>
                                    No MCP servers found.
                                </div>
                            )}

                            {!loading && !error && visibleListings.length > 0 && (
                                <div className={styles.grid}>
                                    {visibleListings.map((item) => (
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
