# Smart Service Request Management System (SSRMS)

Backend API for managing internal service requests.

## Features

- ✅ Create service requests
- ✅ Get all service requests with filters and pagination
- ✅ Update service request status and details
- ✅ Delete service requests (Draft only)
- ✅ RESTful API design
- ✅ Input validation
- ✅ Error handling
- ✅ Request logging
- ✅ Rate limiting

## Tech Stack

- **Runtime:** Node.js 18+
- **Framework:** Express.js
- **Storage:** In-memory (Phase 1)
- **Testing:** Jest + Supertest (coming soon)

## Getting Started

### Prerequisites

- Node.js 18.x or higher
- npm or yarn

### Installation

```bash
# Install dependencies
npm install
```

### Running the Server

```bash
# Development mode (with auto-restart)
npm run dev

# Production mode
npm start
```

Server will start on `http://localhost:3000`

### Testing

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run integration tests only
npm run test:integration
```

## API Documentation

### Base URL

```
http://localhost:3000/api/v1
```

### Endpoints

#### Create Service Request
```http
POST /api/v1/requests
Content-Type: application/json

{
  "title": "Laptop screen replacement needed",
  "description": "My laptop screen has a crack and needs replacement",
  "category": "IT",
  "subCategory": "Hardware",
  "priority": "High",
  "department": "Engineering"
}
```

**Response (201):**
```json
{
  "success": true,
  "data": {
    "requestId": "REQ-2026-001",
    "title": "Laptop screen replacement needed",
    "status": "Submitted",
    "priority": "High",
    "createdAt": "2026-01-20T10:30:00Z",
    ...
  },
  "message": "Request created successfully"
}
```

#### Get All Requests
```http
GET /api/v1/requests?status=Submitted&page=1&limit=20
```

**Query Parameters:**
- `status` - Filter by status
- `priority` - Filter by priority
- `category` - Filter by category
- `assignedTo` - Filter by assignee
- `createdBy` - Filter by creator
- `page` - Page number (default: 1)
- `limit` - Items per page (default: 20, max: 100)
- `sortBy` - Sort field (default: createdAt)
- `sortOrder` - asc or desc (default: desc)

**Response (200):**
```json
{
  "success": true,
  "data": {
    "requests": [...],
    "pagination": {
      "total": 45,
      "page": 1,
      "limit": 20,
      "totalPages": 3
    }
  }
}
```

#### Get Request by ID
```http
GET /api/v1/requests/REQ-2026-001
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "requestId": "REQ-2026-001",
    "title": "Laptop screen replacement needed",
    "description": "...",
    "status": "Submitted",
    "auditLog": [...],
    ...
  }
}
```

#### Update Request
```http
PATCH /api/v1/requests/REQ-2026-001
Content-Type: application/json

{
  "status": "In-Progress",
  "priority": "Critical",
  "assignedTo": "usr_005"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "requestId": "REQ-2026-001",
    "status": "In-Progress",
    ...
  },
  "message": "Request updated successfully"
}
```

#### Delete Request
```http
DELETE /api/v1/requests/REQ-2026-001
```

**Response (200):**
```json
{
  "success": true,
  "message": "Request deleted successfully"
}
```

### Error Responses

All errors follow this format:

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Title is required",
    "details": {
      "field": "title",
      "constraint": "required"
    }
  },
  "timestamp": "2026-01-20T10:30:00Z",
  "path": "/api/v1/requests"
}
```

**Error Codes:**
- `VALIDATION_ERROR` (400) - Invalid input
- `UNAUTHORIZED` (401) - Authentication required
- `FORBIDDEN` (403) - Insufficient permissions
- `NOT_FOUND` (404) - Resource not found
- `SERVER_ERROR` (500) - Internal error

## Project Structure

```
SSRMS/
├── src/
│   ├── app.js              # Express app setup
│   ├── config/
│   │   └── app.config.js   # Configuration
│   ├── controllers/
│   │   └── requestController.js
│   ├── data/
│   │   └── storage.js      # In-memory storage
│   ├── middleware/
│   │   ├── errorMiddleware.js
│   │   └── validationMiddleware.js
│   ├── models/
│   │   └── requestModel.js
│   ├── routes/
│   │   └── requestRoutes.js
│   ├── services/
│   │   └── requestService.js
│   └── utils/
│       ├── idGenerator.js
│       ├── logger.js
│       └── validators.js
├── tests/              # Test files (coming soon)
├── server.js           # Entry point
├── package.json
└── README.md
```

## Configuration

Configuration is managed in `src/config/app.config.js`:

- **Port:** 3000 (override with `PORT` env var)
- **Valid Statuses:** Draft, Submitted, Assigned, In-Progress, Resolved, Closed, Rejected
- **Valid Priorities:** Low, Normal, High, Critical
- **Valid Categories:** IT, HR, Facilities, Operations
- **SLA Days:** Critical=1, High=3, Normal=5, Low=7

## Rate Limiting

API endpoints are rate-limited to 100 requests per 15-minute window per IP address.

## Development

### Code Style

- Follow ESLint rules (coming soon)
- Use meaningful variable names
- Add comments for complex logic
- Keep functions small and focused

### Adding New Features

1. Create model in `src/models/`
2. Create service in `src/services/`
3. Create controller in `src/controllers/`
4. Create routes in `src/routes/`
5. Register routes in `src/app.js`
6. Write tests in `tests/`

## Future Enhancements

- [ ] User authentication (JWT)
- [ ] Role-based access control (RBAC)
- [ ] Comment functionality
- [ ] File attachments
- [ ] Email notifications
- [ ] Dashboard analytics
- [ ] Persistent database (PostgreSQL/MongoDB)
- [ ] WebSocket for real-time updates

## License

MIT

## Support

For issues and questions, please contact the development team.
