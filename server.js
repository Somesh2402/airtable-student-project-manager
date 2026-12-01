require("dotenv").config();
const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const TABLE = process.env.AIRTABLE_TABLE_NAME || "Projects";
const configured = Boolean(process.env.AIRTABLE_TOKEN && process.env.AIRTABLE_BASE_ID);
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

let demoProjects = [
  { id: "demo-1", name: "Portfolio Website", owner: "Aarav Sharma", course: "Web Development", status: "In Progress", dueDate: "2026-12-18", description: "Build a responsive personal portfolio.", tasks: 4 },
  { id: "demo-2", name: "Library Management System", owner: "Priya Verma", course: "Java Programming", status: "Planning", dueDate: "2026-12-22", description: "Design a simple library issue and return system.", tasks: 6 },
  { id: "demo-3", name: "Student Result Analyzer", owner: "Kabir Singh", course: "Python", status: "Completed", dueDate: "2026-11-25", description: "Analyze student marks and generate summaries.", tasks: 3 }
];

function mapRecord(record) {
  const f = record.fields || {};
  return { id: record.id, name: f.Name || "", owner: f.Owner || "", course: f.Course || "", status: f.Status || "Planning", dueDate: f["Due Date"] || "", description: f.Description || "", tasks: Number(f.Tasks || 0) };
}
async function airtableRequest(method, recordId, fields) {
  const url = `https://api.airtable.com/v0/${process.env.AIRTABLE_BASE_ID}/${encodeURIComponent(TABLE)}${recordId ? "/" + recordId : ""}`;
  const response = await fetch(url, {
    method,
    headers: { Authorization: `Bearer ${process.env.AIRTABLE_TOKEN}`, "Content-Type": "application/json" },
    ...(fields ? { body: JSON.stringify(recordId ? { fields } : { fields }) } : {})
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error?.message || "Airtable request failed. Check your table and field names.");
  return data;
}
const toFields = p => ({ Name: p.name, Owner: p.owner, Course: p.course, Status: p.status, "Due Date": p.dueDate || null, Description: p.description || "", Tasks: Number(p.tasks || 0) });

app.get("/api/health", (_req, res) => res.json({ ok: true, mode: configured ? "airtable" : "demo" }));
app.get("/api/projects", async (_req, res) => {
  try {
    if (!configured) return res.json({ mode: "demo", projects: demoProjects });
    const data = await airtableRequest("GET");
    res.json({ mode: "airtable", projects: (data.records || []).map(mapRecord) });
  } catch (e) { res.status(502).json({ error: e.message }); }
});
app.post("/api/projects", async (req, res) => {
  const p = req.body || {};
  if (!p.name || !p.owner) return res.status(400).json({ error: "Project name and owner are required." });
  try {
    if (!configured) {
      const project = { ...p, id: "demo-" + Date.now(), tasks: Number(p.tasks || 0) };
      demoProjects.unshift(project); return res.status(201).json(project);
    }
    const data = await airtableRequest("POST", null, toFields(p));
    res.status(201).json(mapRecord(data));
  } catch (e) { res.status(502).json({ error: e.message }); }
});
app.put("/api/projects/:id", async (req, res) => {
  try {
    if (!configured) {
      const i = demoProjects.findIndex(p => p.id === req.params.id);
      if (i < 0) return res.status(404).json({ error: "Project not found." });
      demoProjects[i] = { ...demoProjects[i], ...req.body }; return res.json(demoProjects[i]);
    }
    const data = await airtableRequest("PATCH", req.params.id, toFields(req.body));
    res.json(mapRecord(data));
  } catch (e) { res.status(502).json({ error: e.message }); }
});
app.delete("/api/projects/:id", async (req, res) => {
  try {
    if (!configured) {
      demoProjects = demoProjects.filter(p => p.id !== req.params.id); return res.json({ ok: true });
    }
    await airtableRequest("DELETE", req.params.id); res.json({ ok: true });
  } catch (e) { res.status(502).json({ error: e.message }); }
});
app.get("*", (_req, res) => res.sendFile(path.join(__dirname, "public", "index.html")));
app.listen(PORT, () => console.log(`Student Project Manager running on port ${PORT} (${configured ? "Airtable" : "demo"} mode)`));