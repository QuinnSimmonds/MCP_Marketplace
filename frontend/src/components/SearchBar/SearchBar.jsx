import React, { useState } from "react";
import styles from "./SearchBar.module.css";

export default function SearchBar({ onQuery, initialValue = "", light = false }) {
    const [query, setQuery] = useState(initialValue);

    const submit = () => onQuery(query);

    const handleKeyDown = (e) => {
        if (e.key === "Enter") submit();
    };

    return (
        <div className={light ? styles.searchWrapLight : styles.searchWrap}>
            <input
                className={styles.searchInput}
                type="text"
                placeholder="Search by name, agency, or category…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleKeyDown}
            />

            <svg
                className={styles.searchIcon}
                width="20"
                height="20"
                viewBox="0 0 16 16"
                fill="none"
                onClick={submit}
            >
                <circle cx="6.5" cy="6.5" r="5" stroke="currentColor" strokeWidth="1.5" />
                <path
                    d="M10.5 10.5L14 14"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                />
            </svg>
        </div>
    );
}
