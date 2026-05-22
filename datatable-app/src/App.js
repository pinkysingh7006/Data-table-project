import React from "react";
import DataTable from "./components/DataTable";
import { TableProvider } from "./context/TableContext";

export default function App() {
  return (
    <TableProvider>
      <DataTable />
    </TableProvider>
  );
}
