import React, { memo } from "react";
import { COLUMNS, STATUS_COLORS } from "../data/columns";
import { formatSalary } from "../utils/export";
import styles from "./DataTable.module.css";

// ─── individual cell ───────────────────────────────────────────────────────
function Cell({ col, value, isEditing, onChange }) {
  if (isEditing && col.editable) {
    return (
      <input
        className={styles.cellInput}
        type={col.type === "number" ? "number" : "text"}
        value={value}
        onChange={e => onChange(col.key, col.type === "number" ? Number(e.target.value) : e.target.value)}
        aria-label={`Edit ${col.label}`}
      />
    );
  }

  if (col.key === "salary") {
    return <span className={styles.salaryCell}>{formatSalary(value)}</span>;
  }

  if (col.key === "status") {
    const colors = STATUS_COLORS[value] || { bg: "#f3f4f6", text: "#374151" };
    return (
      <span
        className={styles.statusBadge}
        style={{ background: colors.bg, color: colors.text }}
      >
        {value}
      </span>
    );
  }

  return (
    <span className={styles.cellText} title={String(value)}>
      {value}
    </span>
  );
}

// ─── row action buttons ────────────────────────────────────────────────────
function RowActions({ rowId, isEditing, hasHistory, onEdit, onSave, onCancel, onUndo }) {
  if (!isEditing) {
    return (
      <button className={`${styles.actionBtn} ${styles.editBtn}`} onClick={() => onEdit(rowId)}>
        Edit
      </button>
    );
  }

  return (
    <div className={styles.editActions}>
      <button className={`${styles.actionBtn} ${styles.saveBtn}`}   onClick={() => onSave(rowId)}>Save</button>
      <button className={`${styles.actionBtn} ${styles.cancelBtn}`} onClick={() => onCancel(rowId)}>✕</button>
      <button
        className={`${styles.actionBtn} ${styles.undoBtn}`}
        onClick={() => onUndo(rowId)}
        disabled={!hasHistory}
        title="Undo last change"
      >
        ↩
      </button>
    </div>
  );
}

// ─── the row itself ────────────────────────────────────────────────────────
function TableRow({ row, isEditing, isDirty, hasHistory, style, onEdit, onSave, onCancel, onUndo, onCellChange }) {
  const rowClass = [
    styles.tableRow,
    isEditing ? styles.rowEditing  : "",
    isDirty   ? styles.rowDirty    : "",
  ].filter(Boolean).join(" ");

  return (
    <div style={style} className={rowClass} role="row">
      {COLUMNS.map(col => (
        <div
          key={col.key}
          className={styles.tableCell}
          style={{ width: col.width, minWidth: col.width }}
          role="cell"
        >
          <Cell
            col={col}
            value={row[col.key]}
            isEditing={isEditing}
            onChange={onCellChange}
          />
        </div>
      ))}
      <div className={styles.tableCell} style={{ width: 130, minWidth: 130 }} role="cell">
        <RowActions
          rowId={row.id}
          isEditing={isEditing}
          hasHistory={hasHistory}
          onEdit={onEdit}
          onSave={onSave}
          onCancel={onCancel}
          onUndo={onUndo}
        />
      </div>
    </div>
  );
}

// memo to avoid re-rendering rows that haven't changed
export default memo(TableRow, (prev, next) => {
  return (
    prev.row        === next.row        &&
    prev.isEditing  === next.isEditing  &&
    prev.isDirty    === next.isDirty    &&
    prev.hasHistory === next.hasHistory &&
    prev.style?.top === next.style?.top
  );
});
