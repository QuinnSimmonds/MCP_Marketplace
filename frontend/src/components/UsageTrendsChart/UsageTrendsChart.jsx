import { useEffect, useState, useMemo } from "react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import styles from "./UsageTrendsChart.module.css";

const TIME_RANGES = [
    { label: "Past 24 Hours", value: "24h", days: 1 },
    { label: "Past Week", value: "week", days: 7 },
    { label: "Past Month", value: "month", days: 30 },
    { label: "Past Year", value: "year", days: 365 },
];

const DEFAULT_RANGE = "week";

function filterByRange(data, rangeDays) {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - rangeDays);
    const cutoffStr = cutoff.toISOString().split("T")[0];
    return data.filter((d) => d.event_date >= cutoffStr);
}

function formatDate(dateStr, range) {
    const d = new Date(dateStr + "T00:00:00");
    if (range === "24h") return d.toLocaleDateString(undefined, { month: "short", day: "numeric", hour: "numeric" });
    if (range === "year") return d.toLocaleDateString(undefined, { month: "short", year: "2-digit" });
    return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

async function fetchTimeSeries(serverId, eventType, visitorRole) {
    const res = await fetch(
        `http://localhost:8000/api/analytics/time-series?server_id=${serverId}&event_type=${eventType}&visitor_role=${visitorRole}`
    );
    if (!res.ok) return [];
    return await res.json();
}

function mergeTimeSeries(agencyData, reviewerData) {
    const map = {};
    for (const d of agencyData) {
        map[d.event_date] = (map[d.event_date] || 0) + d.event_count;
    }
    for (const d of reviewerData) {
        map[d.event_date] = (map[d.event_date] || 0) + d.event_count;
    }
    return Object.entries(map)
        .map(([event_date, event_count]) => ({ event_date, event_count }))
        .sort((a, b) => a.event_date.localeCompare(b.event_date));
}

export default function UsageTrendsChart({ serverId, eventType, title, lineColor, dataLabel }) {
    const [agencyData, setAgencyData] = useState([]);
    const [reviewerData, setReviewerData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [range, setRange] = useState(DEFAULT_RANGE);
    const [roleFilter, setRoleFilter] = useState("all");

    useEffect(() => {
        const load = async () => {
            try {
                setLoading(true);
                setError("");

                const [agency, reviewer] = await Promise.all([
                    fetchTimeSeries(serverId, eventType, "agency_user"),
                    fetchTimeSeries(serverId, eventType, "security_reviewer"),
                ]);

                setAgencyData(agency);
                setReviewerData(reviewer);
            } catch (e) {
                setError(e?.message || "Unable to load analytics.");
            } finally {
                setLoading(false);
            }
        };

        load();
    }, [serverId, eventType]);

    const selectedRange = TIME_RANGES.find((r) => r.value === range);

    const chartData = useMemo(() => {
        let raw;
        if (roleFilter === "agency_user") raw = agencyData;
        else if (roleFilter === "security_reviewer") raw = reviewerData;
        else raw = mergeTimeSeries(agencyData, reviewerData);

        if (!raw.length) return [];
        const filtered = filterByRange(raw, selectedRange.days);
        return filtered.map((d) => ({
            date: formatDate(d.event_date, range),
            rawDate: d.event_date,
            count: d.event_count,
        }));
    }, [agencyData, reviewerData, roleFilter, range, selectedRange]);

    return (
        <div className={styles.chartCard}>
            <div className={styles.chartHeader}>
                <span className={styles.chartTitle}>{title}</span>
                <select
                    className={styles.rangeSelect}
                    value={range}
                    onChange={(e) => setRange(e.target.value)}
                >
                    {TIME_RANGES.map((r) => (
                        <option key={r.value} value={r.value}>
                            {r.label}
                        </option>
                    ))}
                </select>
            </div>

            <div className={styles.filterRow}>
                <button
                    className={`${styles.filterBtn} ${roleFilter === "all" ? styles.filterBtnActive : ""}`}
                    onClick={() => setRoleFilter("all")}
                >
                    All Roles
                </button>
                <button
                    className={`${styles.filterBtn} ${roleFilter === "agency_user" ? styles.filterBtnActive : ""}`}
                    onClick={() => setRoleFilter("agency_user")}
                >
                    Agency Users
                </button>
                <button
                    className={`${styles.filterBtn} ${roleFilter === "security_reviewer" ? styles.filterBtnActive : ""}`}
                    onClick={() => setRoleFilter("security_reviewer")}
                >
                    Security Reviewers
                </button>
            </div>

            {loading && (
                <div className={styles.loading}>Loading analytics...</div>
            )}

            {error && (
                <div className={styles.error}>{error}</div>
            )}

            {!loading && !error && chartData.length === 0 && (
                <div className={styles.empty}>No usage data available for this time range.</div>
            )}

            {!loading && !error && chartData.length > 0 && (
                <ResponsiveContainer width="100%" height={260}>
                    <LineChart data={chartData} margin={{ top: 15, right: 24, left: 24, bottom: 6 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e6e6e6" />
                        <XAxis
                            dataKey="date"
                            tick={{ fontSize: 12, fill: "#888" }}
                            tickLine={false}
                            axisLine={{ stroke: "#e6e6e6" }}
                            tickMargin={10}
                        />
                        <YAxis
                            allowDecimals={false}
                            width={26}
                            tick={{ fontSize: 12, fill: "#888" }}
                            tickLine={false}
                            axisLine={{ stroke: "#e6e6e6" }}
                            tickMargin={8}
                        />
                        <Tooltip
                            contentStyle={{
                                borderRadius: 10,
                                border: "1px solid #e6e6e6",
                                fontSize: 13,
                            }}
                        />
                        <Line
                            type="monotone"
                            dataKey="count"
                            stroke={lineColor}
                            strokeWidth={2}
                            dot={{ r: 4, fill: lineColor }}
                            activeDot={{ r: 6 }}
                            name={dataLabel}
                        />
                    </LineChart>
                </ResponsiveContainer>
            )}
        </div>
    );
}
