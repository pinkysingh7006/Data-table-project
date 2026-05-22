# Employee Data Table

Advanced editable React data table with virtual scrolling for 10,000+ rows.

## Quick Start

```bash
npm install
npm start
```

App opens at **http://localhost:3000**

---

## Features

### Editing
- Click **Edit** on any row to go inline — all fields become inputs
- **Save** commits the change
- **✕** cancels and reverts to the original values
- **↩** undoes the last cell change (full undo stack per row)
- Switching rows while one has unsaved changes triggers a confirmation dialog
- Closing the tab with unsaved changes triggers a browser warning

### Performance
- **Virtual Scroll** mode (default) — only ~20 DOM rows at a time regardless of dataset size, powered by `react-window`
- **Paginated** mode — 50 rows per page as an alternative

### Sorting
- Click any column header to sort ascending
- Click again → descending, click again → removes that column from sort
- Multi-column sort — keep clicking different headers; priority shown as superscript numbers
- "Clear Sort" button removes all sorts at once

### Filtering
- Click **Show Filters** to reveal per-column filter inputs
- Text columns: plain substring match (case-insensitive)
- Numeric columns support operators: `>=50000`, `<=30`, `>2020`, `<100`
- "Clear Filters" removes all filters

### Export
- **↓ Export CSV** exports the currently filtered + sorted view (not just the visible page)

---

## Project Structure

```
src/
├── App.js                      # Root, wraps everything in TableProvider
├── context/
│   └── TableContext.js         # useReducer state management + Context
├── hooks/
│   └── useSortFilter.js        # Sorting and filtering logic
├── data/
│   ├── generator.js            # Generates 10,000 deterministic rows
│   └── columns.js              # Column definitions + status colors
├── utils/
│   └── export.js               # CSV export + salary formatter
└── components/
    ├── DataTable.js            # Main orchestrator component
    ├── DataTable.module.css    # All styles
    ├── TableHeader.js          # Sortable column headers
    ├── FilterRow.js            # Per-column filter inputs
    ├── TableRow.js             # Single row (memo'd for perf)
    ├── Pagination.js           # Page navigation
    └── StatsBar.js             # Record counts + avg salary chip
```

## Dependencies

- `react` + `react-dom` — v18
- `react-window` — virtual scrolling
- `react-scripts` — CRA toolchain
