import { useState, useMemo } from "react";
import { COLUMNS } from "../data/columns";

export function useSortFilter(rows) {
  const [sorts,   setSorts]   = useState([]);
  const [filters, setFilters] = useState({});

  function toggleSort(key) {
    setSorts(prev => {
      const idx = prev.findIndex(s => s.key === key);
      if (idx === -1)              return [...prev, { key, dir: "asc" }];
      if (prev[idx].dir === "asc") return prev.map((s, i) => i === idx ? { ...s, dir: "desc" } : s);
      return prev.filter((_, i) => i !== idx);
    });
  }

  function clearSorts() {
    setSorts([]);
  }

  function updateFilter(key, value) {
    setFilters(prev => ({ ...prev, [key]: value }));
  }

  function clearFilters() {
    setFilters({});
  }

  const processed = useMemo(() => {
    let result = rows;

    // apply filters
    Object.entries(filters).forEach(([key, raw]) => {
      const val = (raw || "").trim();
      if (!val) return;

      const col = COLUMNS.find(c => c.key === key);
      const isNum = col?.type === "number";

      result = result.filter(row => {
        const cell = row[key];

        if (isNum) {
          const num = Number(cell);
          if (val.startsWith(">=")) return num >= Number(val.slice(2));
          if (val.startsWith("<=")) return num <= Number(val.slice(2));
          if (val.startsWith(">"))  return num >  Number(val.slice(1));
          if (val.startsWith("<"))  return num <  Number(val.slice(1));
          return String(cell).includes(val);
        }

        return String(cell).toLowerCase().includes(val.toLowerCase());
      });
    });

    // apply multi-column sort
    if (sorts.length > 0) {
      result = [...result].sort((a, b) => {
        for (const { key, dir } of sorts) {
          const col = COLUMNS.find(c => c.key === key);
          let cmp = col?.type === "number"
            ? a[key] - b[key]
            : String(a[key]).localeCompare(String(b[key]));
          if (dir === "desc") cmp = -cmp;
          if (cmp !== 0) return cmp;
        }
        return 0;
      });
    }

    return result;
  }, [rows, filters, sorts]);

  return { processed, sorts, filters, toggleSort, clearSorts, updateFilter, clearFilters };
}
