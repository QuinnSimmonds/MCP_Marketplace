import React, { useState } from "react";
import styles from "./SearchBar.module.css";

export default function SearchBar({ onQuery }) {
    const [query, setQuery] = useState("");

    const handleChange = (e) => {
        const value = e.target.value;
        setQuery(value);
        onQuery(value); // safe even if it's empty function
    };

    return (
        <div className={styles.searchWrap}>
            <input
                className={styles.searchInput}
                type="text"
                placeholder="Search by name, agency, or category…"
                value={query}
                onChange={handleChange}
            />

            <svg
                className={styles.searchIcon}
                width="18"
                height="18"
                viewBox="0 0 16 16"
                fill="none"
            >
                <circle cx="6.5" cy="6.5" r="5" stroke="#9ca3af" strokeWidth="1.5" />
                <path
                    d="M10.5 10.5L14 14"
                    stroke="#9ca3af"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                />
            </svg>
        </div>
    );
}
