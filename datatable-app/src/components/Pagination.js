import React from "react";
import styles from "./DataTable.module.css";

export default function Pagination({ page, totalPages, totalRows, pageSize, onPageChange }) {
  const start = (page - 1) * pageSize + 1;
  const end   = Math.min(page * pageSize, totalRows);

  const pages = buildPageList(page, totalPages);

  return (
    <div className={styles.pagination}>
      <span className={styles.paginationInfo}>
        {start.toLocaleString()}–{end.toLocaleString()} of {totalRows.toLocaleString()} records
      </span>

      <div className={styles.pageButtons}>
        <button
          className={styles.pageBtn}
          disabled={page === 1}
          onClick={() => onPageChange(1)}
          aria-label="First page"
        >«</button>

        <button
          className={styles.pageBtn}
          disabled={page === 1}
          onClick={() => onPageChange(page - 1)}
          aria-label="Previous page"
        >‹</button>

        {pages.map((p, i) =>
          p === "…" ? (
            <span key={`ellipsis-${i}`} className={styles.ellipsis}>…</span>
          ) : (
            <button
              key={p}
              className={`${styles.pageBtn} ${p === page ? styles.activePage : ""}`}
              onClick={() => onPageChange(p)}
              aria-current={p === page ? "page" : undefined}
            >
              {p}
            </button>
          )
        )}

        <button
          className={styles.pageBtn}
          disabled={page === totalPages}
          onClick={() => onPageChange(page + 1)}
          aria-label="Next page"
        >›</button>

        <button
          className={styles.pageBtn}
          disabled={page === totalPages}
          onClick={() => onPageChange(totalPages)}
          aria-label="Last page"
        >»</button>
      </div>

      <span className={styles.paginationInfo} style={{ textAlign: "right" }}>
        Page {page} of {totalPages.toLocaleString()}
      </span>
    </div>
  );
}

function buildPageList(current, total) {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);

  const pages = [];
  pages.push(1);

  if (current > 3)       pages.push("…");
  if (current > 2)       pages.push(current - 1);
  if (current !== 1 && current !== total) pages.push(current);
  if (current < total - 1) pages.push(current + 1);
  if (current < total - 2) pages.push("…");

  pages.push(total);

  return [...new Set(pages)]; // dedupe edge cases
}
