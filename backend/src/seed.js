const db = require("./db");

const clients = [
  { company_name: "Astra Dynamics Pvt Ltd", country: "India", entity_type: "Private Limited" },
  { company_name: "NovaBridge Inc", country: "USA", entity_type: "C-Corporation" },
  { company_name: "Meridian Holdings GmbH", country: "Germany", entity_type: "GmbH" },
  { company_name: "Crestline Ventures Pte", country: "Singapore", entity_type: "Private Limited" },
  { company_name: "Solara Energy Ltd", country: "UK", entity_type: "Limited Company" },
];

const taskTemplates = [
  {
    title: "Annual GST Return Filing",
    description: "File GSTR-9 annual return for the fiscal year",
    category: "Tax Filing",
    priority: "High",
    daysOffset: -5,
    status: "Pending",
  },
  {
    title: "TDS Quarterly Return",
    description: "Submit TDS return Form 26Q for Q3",
    category: "Tax Filing",
    priority: "Critical",
    daysOffset: -15,
    status: "Pending",
  },
  {
    title: "Board Meeting Minutes",
    description: "Prepare and file board meeting minutes with registrar",
    category: "Secretarial",
    priority: "Medium",
    daysOffset: 10,
    status: "In Progress",
  },
  {
    title: "Financial Statement Audit",
    description: "Coordinate with auditors for FY audit completion",
    category: "Audit",
    priority: "Critical",
    daysOffset: 20,
    status: "Pending",
  },
  {
    title: "ROC Annual Filing",
    description: "File AOC-4 and MGT-7 with the Registrar of Companies",
    category: "Regulatory",
    priority: "High",
    daysOffset: -2,
    status: "Pending",
  },
  {
    title: "Advance Tax Payment Q4",
    description: "Ensure advance tax payment before due date",
    category: "Tax Payment",
    priority: "Critical",
    daysOffset: 5,
    status: "Pending",
  },
  {
    title: "Payroll Compliance Review",
    description: "Monthly payroll compliance check — PF, ESI, PT",
    category: "Payroll",
    priority: "High",
    daysOffset: 3,
    status: "Completed",
  },
  {
    title: "Transfer Pricing Documentation",
    description: "Prepare TP documentation for related party transactions",
    category: "Tax Filing",
    priority: "High",
    daysOffset: 30,
    status: "In Progress",
  },
  {
    title: "FEMA Compliance Report",
    description: "Submit FC-GPR form for foreign investment received",
    category: "Regulatory",
    priority: "Critical",
    daysOffset: -8,
    status: "Pending",
  },
  {
    title: "Employee Stock Option Compliance",
    description: "File Form 3CD for ESOP perquisites",
    category: "Secretarial",
    priority: "Medium",
    daysOffset: 45,
    status: "Pending",
  },
];

function addDays(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().split("T")[0];
}

function seed() {
  const existing = db.prepare("SELECT COUNT(*) as count FROM clients").get();
  if (existing.count > 0) {
    console.log("Database already seeded. Skipping.");
    return;
  }

  const insertClient = db.prepare(
    "INSERT INTO clients (company_name, country, entity_type) VALUES (?, ?, ?)"
  );
  const insertTask = db.prepare(`
    INSERT INTO tasks (client_id, title, description, category, due_date, status, priority)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  const insertAll = db.transaction(() => {
    for (const client of clients) {
      const result = insertClient.run(client.company_name, client.country, client.entity_type);
      const clientId = result.lastInsertRowid;

      // Assign 4–6 random tasks per client
      const shuffled = [...taskTemplates].sort(() => Math.random() - 0.5).slice(0, 5 + Math.floor(Math.random() * 2));
      for (const t of shuffled) {
        insertTask.run(
          clientId,
          t.title,
          t.description,
          t.category,
          addDays(t.daysOffset),
          t.status,
          t.priority
        );
      }
    }
  });

  insertAll();
  console.log(`✓ Seeded ${clients.length} clients with tasks`);
}

seed();
