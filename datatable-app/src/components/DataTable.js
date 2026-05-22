import React, { useState, useCallback, useMemo, useRef } from "react";
import { FixedSizeList as List } from "react-window";

import { useTable } from "../context/TableContext";
import { useSortFilter } from "../hooks/useSortFilter";
import { TOTAL_TABLE_WIDTH } from "../data/columns";
import { exportToCSV } from "../utils/export";

import TableHeader  from "./TableHeader";
import FilterRow    from "./FilterRow";
import TableRow     from "./TableRow";
import Pagination   from "./Pagination";
import StatsBar     from "./StatsBar";

import styles from "./DataTable.module.css";

const ROW_HEIGHT  = 38;
const PAGE_SIZE   = 50;
const HEADER_H    = 40;
const FILTER_H    = 38;
const TABLE_H     = 560; // virtual list height

export default function DataTable() {
  const { state, dispatch } = useTable();

  const [editingId,    setEditingId]    = useState(null);
  const [showFilters,  setShowFilters]  = useState(false);
  const [viewMode,     setViewMode]     = useState("virtual"); // "virtual" | "paginated"
  const [page,         setPage]         = useState(1);

  const listRef = useRef();

  const { processed, sorts, filters, toggleSort, clearSorts, updateFilter, clearFilters } =
    useSortFilter(state.rows);

  // ── computed stats ────────────────────────────────────────────────────
  const avgSalary = useMemo(() => {
    if (!state.rows.length) return 0;
    return Math.round(state.rows.reduce((sum, r) => sum + r.salary, 0) / state.rows.length);
  }, [state.rows]);

  const dirtyCount = useMemo(
    () => Object.values(state.dirty).filter(Boolean).length,
    [state.dirty]
  );

  // ── editing helpers ───────────────────────────────────────────────────
  const handleStartEdit = useCallback((id) => {
    if (editingId !== null && editingId !== id) {
      const ok = window.confirm(
        "You have unsaved changes on another row. Discard them and edit this one?"
      );
      if (!ok) return;
      dispatch({ type: "CANCEL_ROW", id: editingId });
    }
    dispatch({ type: "START_EDIT", id });
    setEditingId(id);
  }, [editingId, dispatch]);

  const handleSave = useCallback((id) => {
    dispatch({ type: "SAVE_ROW", id });
    setEditingId(null);
  }, [dispatch]);

  const handleCancel = useCallback((id) => {
    dispatch({ type: "CANCEL_ROW", id });
    setEditingId(null);
  }, [dispatch]);

  const handleUndo = useCallback((id) => {
    dispatch({ type: "UNDO_ROW", id });
  }, [dispatch]);

  const handleCellChange = useCallback((id) => (key, value) => {
    dispatch({ type: "UPDATE_CELL", id, key, value });
  }, [dispatch]);

  // ── filter / sort helpers ─────────────────────────────────────────────
  function handleToggleSort(key) {
    toggleSort(key);
    setPage(1);
    if (listRef.current) listRef.current.scrollToItem(0);
  }

  function handleFilter(key, val) {
    updateFilter(key, val);
    setPage(1);
  }

  function handleClearFilters() {
    clearFilters();
    setPage(1);
  }

  // ── pagination slice ──────────────────────────────────────────────────
  const totalPages   = Math.ceil(processed.length / PAGE_SIZE);
  const pagedRows    = processed.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const visibleRows  = viewMode === "virtual" ? processed : pagedRows;

  // ── row renderer for react-window ─────────────────────────────────────
  // this has to be a stable function reference, so we memoize it
  const VirtualRow = useMemo(() => {
    return function VirtualRow({ index, style }) {
      const row       = visibleRows[index];
      const isEditing = editingId === row.id;
      const isDirty   = !!state.dirty[row.id];
      const hasHist   = (state.history[row.id] || []).length > 0;

      return (
        <TableRow
          row={row}
          style={style}
          isEditing={isEditing}
          isDirty={isDirty}
          hasHistory={hasHist}
          onEdit={handleStartEdit}
          onSave={handleSave}
          onCancel={handleCancel}
          onUndo={handleUndo}
          onCellChange={handleCellChange(row.id)}
        />
      );
    };
  // we intentionally re-memoize when any of these change
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visibleRows, editingId, state.dirty, state.history]);

  // ── export ────────────────────────────────────────────────────────────
  function handleExport() {
    exportToCSV(processed);
  }

  // ── loading state ─────────────────────────────────────────────────────
  if (!state.rows.length) {
    return (
      <div className={styles.loading}>
        <div className={styles.spinner} />
        <p>Generating 10,000 rows…</p>
      </div>
    );
  }

  return (
    <div className={styles.wrapper}>

      {/* ── top bar ── */}
      <div className={styles.topBar}>
        <div>
          <h1 className={styles.title}>Employee Registry</h1>
          <p className={styles.subtitle}>
            Advanced editable table · 10,000 rows · virtual scroll
          </p>
        </div>
        <div className={styles.topActions}>
          <StatsBar
            totalRows={state.rows.length}
            shownRows={processed.length}
            avgSalary={avgSalary}
            dirtyCount={dirtyCount}
          />
          <button className={`${styles.toolbarBtn} ${styles.exportBtn}`} onClick={handleExport}>
            ↓ Export CSV
          </button>
        </div>
      </div>

      {/* ── toolbar ── */}
      <div className={styles.toolbar}>
        <div className={styles.toolbarLeft}>
          <button
            className={`${styles.toolbarBtn} ${showFilters ? styles.activeBtn : ""}`}
            onClick={() => setShowFilters(f => !f)}
          >
            {showFilters ? "Hide Filters" : "Show Filters"}
          </button>

          {sorts.length > 0 && (
            <button className={`${styles.toolbarBtn} ${styles.dangerBtn}`} onClick={clearSorts}>
              Clear Sort ({sorts.length})
            </button>
          )}

          {Object.values(filters).some(v => v.trim()) && (
            <button className={`${styles.toolbarBtn} ${styles.dangerBtn}`} onClick={handleClearFilters}>
              Clear Filters
            </button>
          )}
        </div>

        <div className={styles.toolbarRight}>
          <span className={styles.modeLabel}>Render mode:</span>
          {["virtual", "paginated"].map(mode => (
            <button
              key={mode}
              className={`${styles.toolbarBtn} ${viewMode === mode ? styles.activeBtn : ""}`}
              onClick={() => { setViewMode(mode); setPage(1); }}
            >
              {mode === "virtual" ? "Virtual Scroll" : "Paginated"}
            </button>
          ))}
        </div>
      </div>

      {/* ── table ── */}
      <div className={styles.tableWrapper}>
        <div className={styles.tableScroll}>

          {/* header */}
          <div style={{ minWidth: TOTAL_TABLE_WIDTH }}>
            <TableHeader sorts={sorts} onSort={handleToggleSort} />
            {showFilters && (
              <FilterRow
                filters={filters}
                onChange={handleFilter}
                onClear={handleClearFilters}
              />
            )}
          </div>

          {/* body */}
          {viewMode === "virtual" ? (
            <List
              ref={listRef}
              height={TABLE_H - HEADER_H - (showFilters ? FILTER_H : 0)}
              itemCount={visibleRows.length}
              itemSize={ROW_HEIGHT}
              width={Math.max(TOTAL_TABLE_WIDTH, "100%")}
              overscanCount={12}
            >
              {VirtualRow}
            </List>
          ) : (
            <div style={{ minWidth: TOTAL_TABLE_WIDTH }}>
              {visibleRows.map((row, i) => (
                <TableRow
                  key={row.id}
                  row={row}
                  style={{ height: ROW_HEIGHT }}
                  isEditing={editingId === row.id}
                  isDirty={!!state.dirty[row.id]}
                  hasHistory={(state.history[row.id] || []).length > 0}
                  onEdit={handleStartEdit}
                  onSave={handleSave}
                  onCancel={handleCancel}
                  onUndo={handleUndo}
                  onCellChange={handleCellChange(row.id)}
                />
              ))}
            </div>
          )}
        </div>

        {/* empty state */}
        {processed.length === 0 && (
          <div className={styles.emptyState}>
            <span>No records match the current filters.</span>
            <button className={styles.toolbarBtn} onClick={handleClearFilters}>
              Clear filters
            </button>
          </div>
        )}
      </div>

      {/* pagination (paginated mode only) */}
      {viewMode === "paginated" && processed.length > 0 && (
        <Pagination
          page={page}
          totalPages={totalPages}
          totalRows={processed.length}
          pageSize={PAGE_SIZE}
          onPageChange={setPage}
        />
      )}

      {/* footer hint */}
      <div className={styles.hint}>
        <span>Click column headers to sort · hold Shift to multi-sort (order shown as superscript)</span>
        <span>Numeric filters: <code>&gt;=50000</code> · <code>&lt;30</code> · <code>&gt;=2020</code></span>
      </div>
    </div>
  );
}
