---
agent: agent
---
Generate backend code following this structure:

- Node.js + Express
- Folder structure:
  - src/app.js
  - src/routes/serviceRequestRoutes.js
  - src/controllers/serviceRequestController.js
  - src/models/serviceRequestModel.js

Service Request fields:
- id (number)
- title (string)
- description (string)
- priority (Low | Medium | High)
- status (Open | In Progress | Closed)
- createdAt (ISO date)

Use in-memory storage.
Add proper error handling and comments.
                  