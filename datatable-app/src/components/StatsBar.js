import React from "react";
import { formatSalary } from "../utils/export";
import styles from "./DataTable.module.css";

export default function StatsBar({ totalRows, shownRows, avgSalary, dirtyCount }) {
  const stats = [
    { label: "Total Records",  value: totalRows.toLocaleString() },
    { label: "Shown",          value: shownRows.toLocaleString() },
    { label: "Avg Salary",     value: formatSalary(avgSalary)    },
  ];

  return (
    <div className={styles.statsBar}>
      {stats.map(s => (
        <div key={s.label} className={styles.statChip}>
          <span className={styles.statLabel}>{s.label}</span>
          <span className={styles.statValue}>{s.value}</span>
        </div>
      ))}

      {dirtyCount > 0 && (
        <div className={`${styles.statChip} ${styles.dirtyChip}`}>
          <span className={styles.statLabel}>Unsaved</span>
          <span className={styles.statValue}>⚠ {dirtyCount} row{dirtyCount > 1 ? "s" : ""}</span>
        </div>
      )}
    </div>
  );
}
