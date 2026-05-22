import React from "react";
import { COLUMNS } from "../data/columns";
import styles from "./DataTable.module.css";

export default function TableHeader({ sorts, onSort }) {
  function getSortInfo(key) {
    const idx = sorts.findIndex(s => s.key === key);
    if (idx === -1) return null;
    return { dir: sorts[idx].dir, rank: idx + 1, multi: sorts.length > 1 };
  }

  return (
    <div className={styles.headerRow}>
      {COLUMNS.map(col => {
        const sort = getSortInfo(col.key);
        return (
          <div
            key={col.key}
            className={styles.headerCell}
            style={{ width: col.width, minWidth: col.width }}
            onClick={() => onSort(col.key)}
            role="columnheader"
            aria-sort={sort ? (sort.dir === "asc" ? "ascending" : "descending") : "none"}
          >
            <span className={styles.headerLabel}>{col.label}</span>
            <span className={styles.sortIcon} aria-hidden="true">
              {sort ? (
                <>
                  {sort.dir === "asc" ? "↑" : "↓"}
                  {sort.multi && <sup className={styles.sortRank}>{sort.rank}</sup>}
                </>
              ) : (
                <span className={styles.sortPlaceholder}>⇅</span>
              )}
            </span>
          </div>
        );
      })}
      <div className={`${styles.headerCell} ${styles.actionsHeader}`} style={{ width: 130, minWidth: 130 }}>
        Actions
      </div>
    </div>
  );
}
