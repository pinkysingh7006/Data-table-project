const DEPARTMENTS = [
  "Engineering", "Design", "Marketing",
  "Sales", "Finance", "HR", "Legal", "Operations",
];

const STATUSES = ["Active", "On Leave", "Remote", "Probation"];

const ROLES = [
  "Engineer", "Designer", "Manager",
  "Analyst", "Director", "Lead", "Intern",
];

const FIRST_NAMES = [
  "Alice", "Bob", "Clara", "David", "Eva",
  "Frank", "Grace", "Henry", "Iris", "Jake",
  "Kira", "Liam", "Maya", "Noah", "Olivia",
  "Paul", "Quinn", "Rosa", "Sam", "Tara",
];

const LAST_NAMES = [
  "Smith", "Johnson", "Williams", "Brown", "Jones",
  "Garcia", "Miller", "Davis", "Wilson", "Moore",
  "Taylor", "Anderson", "Thomas", "Jackson", "White",
  "Harris", "Martin", "Thompson", "Lee", "Walker",
];

function makeName(i) {
  const first = FIRST_NAMES[i % FIRST_NAMES.length];
  const last  = LAST_NAMES[Math.floor(i / FIRST_NAMES.length) % LAST_NAMES.length];
  return `${first} ${last}`;
}

function makeEmail(name, i) {
  const clean = name.toLowerCase().replace(" ", ".");
  return `${clean}${i > 399 ? i : ""}@company.io`;
}

function makeDate(i) {
  const year  = 2015 + (i % 9);
  const month = String((i % 12) + 1).padStart(2, "0");
  const day   = String((i % 28) + 1).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function generateRows(count = 10000) {
  return Array.from({ length: count }, (_, i) => {
    const name = makeName(i);
    return {
      id:         i + 1,
      name,
      email:      makeEmail(name, i),
      department: DEPARTMENTS[i % DEPARTMENTS.length],
      role:       ROLES[i % ROLES.length],
      salary:     30000 + Math.round((Math.sin(i * 9301 + 49297) * 0.5 + 0.5) * 120000),
      age:        22 + (i % 43),
      status:     STATUSES[i % STATUSES.length],
      joined:     makeDate(i),
    };
  });
}
