import { useEffect, useState, useMemo } from "react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { useRole } from "../../context/RoleContext";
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

export default function UsageTrendsChart({ serverId }) {
    const { role } = useRole();
    const [allData, setAllData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [range, setRange] = useState(DEFAULT_RANGE);

    useEffect(() => {
        const load = async () => {
            try {
                setLoading(true);
                setError("");

                const res = await fetch(
                    `http://localhost:8000/api/analytics/time-series?server_id=${serverId}&event_type=GITHUB_CLICK&visitor_role=${role}`
                );

                if (!res.ok) throw new Error(`API error: ${res.status}`);

                const data = await res.json();
                setAllData(data);
            } catch (e) {
                setError(e?.message || "Unable to load analytics.");
            } finally {
                setLoading(false);
            }
        };

        load();
    }, [serverId, role]);

    const selectedRange = TIME_RANGES.find((r) => r.value === range);

    const chartData = useMemo(() => {
        if (!allData.length) return [];
        const filtered = filterByRange(allData, selectedRange.days);
        return filtered.map((d) => ({
            date: formatDate(d.event_date, range),
            rawDate: d.event_date,
            views: d.event_count,
        }));
    }, [allData, range, selectedRange]);

    return (
        <div className={styles.chartCard}>
            <div className={styles.chartHeader}>
                <span className={styles.chartTitle}>MCP Github Visited</span>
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
                <ResponsiveContainer width="100%" height={280}>
                    <LineChart data={chartData} margin={{ top: 8, right: 16, left: 0, bottom: 8 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e6e6e6" />
                        <XAxis
                            dataKey="date"
                            tick={{ fontSize: 12, fill: "#888" }}
                            tickLine={false}
                            axisLine={{ stroke: "#e6e6e6" }}
                        />
                        <YAxis
                            allowDecimals={false}
                            tick={{ fontSize: 12, fill: "#888" }}
                            tickLine={false}
                            axisLine={{ stroke: "#e6e6e6" }}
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
                            dataKey="views"
                            stroke="#2563eb"
                            strokeWidth={2}
                            dot={{ r: 4, fill: "#2563eb" }}
                            activeDot={{ r: 6 }}
                            name="Clicks"
                        />
                    </LineChart>
                </ResponsiveContainer>
            )}
        </div>
    );
}
