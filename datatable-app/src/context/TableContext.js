import React, { createContext, useContext, useReducer, useEffect } from "react";
import { generateRows } from "../data/generator";

// ─── state shape ──────────────────────────────────────────────────────────
// rows:     array of all row objects
// original: { [id]: rowSnapshot }  — snapshot taken when edit starts
// dirty:    { [id]: boolean }       — true if modified but not yet saved
// history:  { [id]: rowSnapshot[] } — undo stack per row

const initialState = {
  rows:     [],
  original: {},
  dirty:    {},
  history:  {},
};

// ─── reducer ─────────────────────────────────────────────────────────────
function tableReducer(state, action) {
  switch (action.type) {

    case "INIT_ROWS":
      return { ...state, rows: action.rows };

    case "START_EDIT": {
      const row = state.rows.find(r => r.id === action.id);
      return {
        ...state,
        original: { ...state.original, [action.id]: { ...row } },
        history:  { ...state.history,  [action.id]: [] },
      };
    }

    case "UPDATE_CELL": {
      const prevRow = state.rows.find(r => r.id === action.id);
      const updatedRows = state.rows.map(r =>
        r.id === action.id ? { ...r, [action.key]: action.value } : r
      );
      const prevStack = state.history[action.id] || [];
      return {
        ...state,
        rows:    updatedRows,
        dirty:   { ...state.dirty,   [action.id]: true },
        history: { ...state.history, [action.id]: [...prevStack, { ...prevRow }] },
      };
    }

    case "SAVE_ROW":
      return {
        ...state,
        dirty:    { ...state.dirty,    [action.id]: false },
        original: { ...state.original, [action.id]: undefined },
        history:  { ...state.history,  [action.id]: [] },
      };

    case "CANCEL_ROW": {
      const orig = state.original[action.id];
      if (!orig) return state;
      return {
        ...state,
        rows:     state.rows.map(r => r.id === action.id ? orig : r),
        dirty:    { ...state.dirty,    [action.id]: false },
        original: { ...state.original, [action.id]: undefined },
        history:  { ...state.history,  [action.id]: [] },
      };
    }

    case "UNDO_ROW": {
      const stack = state.history[action.id] || [];
      if (!stack.length) return state;
      const prev  = stack[stack.length - 1];
      return {
        ...state,
        rows:    state.rows.map(r => r.id === action.id ? prev : r),
        dirty:   { ...state.dirty,   [action.id]: stack.length > 1 },
        history: { ...state.history, [action.id]: stack.slice(0, -1) },
      };
    }

    default:
      return state;
  }
}

// ─── context ─────────────────────────────────────────────────────────────
const TableContext = createContext(null);

export function TableProvider({ children }) {
  const [state, dispatch] = useReducer(tableReducer, initialState);

  // generate data once on mount
  useEffect(() => {
    const rows = generateRows(10000);
    dispatch({ type: "INIT_ROWS", rows });
  }, []);

  // warn before closing tab when unsaved changes exist
  useEffect(() => {
    const hasDirty = Object.values(state.dirty).some(Boolean);
    function handleBeforeUnload(e) {
      if (hasDirty) {
        e.preventDefault();
        e.returnValue = "";
      }
    }
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [state.dirty]);

  return (
    <TableContext.Provider value={{ state, dispatch }}>
      {children}
    </TableContext.Provider>
  );
}

export function useTable() {
  const ctx = useContext(TableContext);
  if (!ctx) throw new Error("useTable must be used inside <TableProvider>");
  return ctx;
}
