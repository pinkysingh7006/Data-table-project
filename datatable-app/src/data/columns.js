export const COLUMNS = [
  { key: "id",         label: "ID",         type: "number", width: 64,  editable: false },
  { key: "name",       label: "Name",        type: "text",   width: 175, editable: true  },
  { key: "email",      label: "Email",       type: "text",   width: 215, editable: true  },
  { key: "department", label: "Department",  type: "text",   width: 125, editable: true  },
  { key: "role",       label: "Role",        type: "text",   width: 110, editable: true  },
  { key: "salary",     label: "Salary",      type: "number", width: 105, editable: true  },
  { key: "age",        label: "Age",         type: "number", width: 68,  editable: true  },
  { key: "status",     label: "Status",      type: "text",   width: 100, editable: true  },
  { key: "joined",     label: "Joined",      type: "text",   width: 108, editable: true  },
];

// sum of all column widths + 130 for actions column
export const TOTAL_TABLE_WIDTH = COLUMNS.reduce((s, c) => s + c.width, 0) + 130;

export const STATUS_COLORS = {
  Active:     { bg: "#d1fae5", text: "#065f46" },
  Remote:     { bg: "#dbeafe", text: "#1e40af" },
  "On Leave": { bg: "#fef3c7", text: "#92400e" },
  Probation:  { bg: "#fce7f3", text: "#9d174d" },
};
