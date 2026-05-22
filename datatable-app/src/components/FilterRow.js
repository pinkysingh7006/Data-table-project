import React from "react";
import { COLUMNS } from "../data/columns";
import styles from "./DataTable.module.css";

export default function FilterRow({ filters, onChange, onClear }) {
  return (
    <div className={styles.filterRow}>
      {COLUMNS.map(col => (
        <div
          key={col.key}
          className={styles.filterCell}
          style={{ width: col.width, minWidth: col.width }}
        >
          <input
            type="text"
            placeholder={col.type === "number" ? ">= or text…" : "filter…"}
            value={filters[col.key] || ""}
            onChange={e => onChange(col.key, e.target.value)}
            className={styles.filterInput}
            aria-label={`Filter by ${col.label}`}
          />
        </div>
      ))}
      <div className={styles.filterCell} style={{ width: 130, minWidth: 130 }}>
        <button onClick={onClear} className={styles.clearBtn}>
          Clear all
        </button>
      </div>
    </div>
  );
}
