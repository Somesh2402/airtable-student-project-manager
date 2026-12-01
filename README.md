# ProjectHub — Student Project & Task Management System

A responsive BCA minor project that helps students organize academic projects, owners, courses, deadlines and status. Built with HTML, CSS, JavaScript, Node.js, Express and Airtable.

## Features
- Dashboard with total, in-progress, completed and planning counts
- Create, edit and delete projects
- Search by project, owner, course or description
- Filter by project status
- Responsive layout for mobile and desktop
- Airtable REST API integration with a server-side token
- Demo mode with sample projects when Airtable credentials are not configured

## Run locally
1. Install Node.js 18 or later.
2. Clone this repository.
3. Run `npm install`.
4. Copy `.env.example` to `.env` and add Airtable credentials (optional).
5. Run `npm start` and open http://localhost:3000.

Without Airtable credentials, the app starts in demo mode. Demo changes are held in server memory and reset when the server restarts.

## Airtable setup
Create a base and a table named **Projects** with these exact fields: Name (single line text, primary), Owner (single line text), Course (single line text), Status (single select: Planning, In Progress, Completed), Due Date (date), Description (long text), Tasks (number).

Create an Airtable Personal Access Token with record read/write access to this base. Never commit the token or put it in browser JavaScript.

Set these environment variables in Render:
- `AIRTABLE_TOKEN` — personal access token
- `AIRTABLE_BASE_ID` — base ID (usually starts with app)
- `AIRTABLE_TABLE_NAME` — table name (default Projects)

## Render deployment
Create a Node Web Service from this repository. Build command: `npm install`. Start command: `npm start`. Add the Airtable variables above to enable persistent Airtable storage. Without them, the site runs in demo mode.

## API
- `GET /api/health` — service health and mode
- `GET /api/projects` — list projects
- `POST /api/projects` — create project
- `PUT /api/projects/:id` — update project
- `DELETE /api/projects/:id` — delete project

**Academic project:** Student Project & Task Management System using Airtable  
**Category:** Product Toolkit / Web Application