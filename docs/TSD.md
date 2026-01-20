# Technical Specification Document (TSD)
## Smart Service Request Management System (SSRMS)

**Project Name:** Smart Service Request Management System  
**Date Created:** January 20, 2026  
**Version:** 1.0  
**Technical Lead:** Development Team

---

## 1. System Architecture

### 1.1 Architecture Overview

The SSRMS follows a **3-tier architecture** with clear separation of concerns:

```
┌─────────────────────────────────────────────────────┐
│                   Presentation Layer                 │
│         (HTML + CSS + Vanilla JavaScript)            │
│  ┌──────────────┐  ┌──────────────┐  ┌───────────┐ │
│  │   Employee   │  │   Manager    │  │   Admin   │ │
│  │   Dashboard  │  │   Dashboard  │  │   Panel   │ │
│  └──────────────┘  └──────────────┘  └───────────┘ │
└─────────────────────────────────────────────────────┘
                         │
                    HTTP/HTTPS
                         │
┌─────────────────────────────────────────────────────┐
│                 Application Layer                    │
│              (Node.js + Express.js)                  │
│  ┌──────────────┐  ┌──────────────┐  ┌───────────┐ │
│  │     API      │  │  Middleware  │  │   Auth    │ │
│  │   Routes     │  │   Handlers   │  │  Service  │ │
│  └──────────────┘  └──────────────┘  └───────────┘ │
└─────────────────────────────────────────────────────┘
                         │
                         │
┌─────────────────────────────────────────────────────┐
│                   Data Layer                         │
│              (In-Memory Storage)                     │
│  ┌──────────────┐  ┌──────────────┐  ┌───────────┐ │
│  │   Requests   │  │    Users     │  │ Categories│ │
│  │   Array      │  │    Array     │  │   Array   │ │
│  └──────────────┘  └──────────────┘  └───────────┘ │
└─────────────────────────────────────────────────────┘
```

### 1.2 Technology Stack

| Component | Technology | Version | Purpose |
|-----------|-----------|---------|---------|
| **Runtime** | Node.js | 18.x+ | Server-side JavaScript runtime |
| **Framework** | Express.js | 4.18+ | Web application framework |
| **Testing** | Jest | 29.x+ | Unit and integration testing |
| **API Testing** | Supertest | 6.x+ | HTTP assertion library |
| **Frontend** | Vanilla JS | ES6+ | Client-side interactivity |
| **Storage** | In-Memory | N/A | Arrays/Objects (Phase 1) |

### 1.3 Design Patterns

- **MVC Pattern:** Separation of routes, controllers, and data models
- **Repository Pattern:** Data access abstraction layer
- **Middleware Chain:** Request validation, authentication, error handling
- **RESTful API:** Resource-based URL design with HTTP verbs

---

## 2. API Design

### 2.1 API Conventions

- **Base URL:** `http://localhost:3000/api/v1`
- **Content-Type:** `application/json`
- **Authentication:** Session-based (cookies)
- **HTTP Methods:** GET, POST, PUT, PATCH, DELETE
- **Status Codes:** 200 (OK), 201 (Created), 400 (Bad Request), 401 (Unauthorized), 403 (Forbidden), 404 (Not Found), 500 (Server Error)

### 2.2 Authentication APIs

#### POST /api/v1/auth/login
**Description:** Authenticate user and create session

**Request:**
```json
{
  "email": "john.doe@company.com",
  "password": "securePassword123"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "userId": "usr_001",
    "email": "john.doe@company.com",
    "name": "John Doe",
    "role": "employee",
    "department": "IT"
  },
  "token": "session_token_xyz"
}
```

#### POST /api/v1/auth/logout
**Description:** End user session

**Response (200):**
```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

#### GET /api/v1/auth/me
**Description:** Get current authenticated user

**Response (200):**
```json
{
  "success": true,
  "data": {
    "userId": "usr_001",
    "email": "john.doe@company.com",
    "name": "John Doe",
    "role": "employee",
    "department": "IT"
  }
}
```

---

### 2.3 Service Request APIs

#### POST /api/v1/requests
**Description:** Create new service request

**Request:**
```json
{
  "title": "Laptop screen replacement needed",
  "description": "My laptop screen has a crack and needs replacement",
  "category": "IT",
  "subCategory": "Hardware",
  "priority": "High",
  "department": "Engineering",
  "customFields": {
    "assetId": "LAPTOP-1234",
    "location": "Building A, Floor 3"
  }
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
    "createdBy": "usr_001",
    "createdAt": "2026-01-20T10:30:00Z",
    "assignedTo": null,
    "category": "IT",
    "subCategory": "Hardware"
  }
}
```

#### GET /api/v1/requests
**Description:** Get all requests (with filters)

**Query Parameters:**
- `status` - Filter by status (Submitted, Assigned, In-Progress, Resolved, Closed)
- `category` - Filter by category
- `priority` - Filter by priority
- `assignedTo` - Filter by assignee
- `createdBy` - Filter by creator
- `page` - Page number (default: 1)
- `limit` - Items per page (default: 20)
- `sortBy` - Sort field (default: createdAt)
- `sortOrder` - asc or desc (default: desc)

**Response (200):**
```json
{
  "success": true,
  "data": {
    "requests": [
      {
        "requestId": "REQ-2026-001",
        "title": "Laptop screen replacement needed",
        "status": "Submitted",
        "priority": "High",
        "category": "IT",
        "createdBy": "usr_001",
        "createdByName": "John Doe",
        "createdAt": "2026-01-20T10:30:00Z",
        "assignedTo": null,
        "dueDate": "2026-01-23T10:30:00Z"
      }
    ],
    "pagination": {
      "total": 45,
      "page": 1,
      "limit": 20,
      "totalPages": 3
    }
  }
}
```

#### GET /api/v1/requests/:requestId
**Description:** Get single request details

**Response (200):**
```json
{
  "success": true,
  "data": {
    "requestId": "REQ-2026-001",
    "title": "Laptop screen replacement needed",
    "description": "My laptop screen has a crack and needs replacement",
    "status": "Assigned",
    "priority": "High",
    "category": "IT",
    "subCategory": "Hardware",
    "createdBy": "usr_001",
    "createdByName": "John Doe",
    "createdByEmail": "john.doe@company.com",
    "createdAt": "2026-01-20T10:30:00Z",
    "updatedAt": "2026-01-20T11:15:00Z",
    "assignedTo": "usr_005",
    "assignedToName": "Alice Smith",
    "dueDate": "2026-01-23T10:30:00Z",
    "comments": [
      {
        "commentId": "cmt_001",
        "userId": "usr_005",
        "userName": "Alice Smith",
        "text": "I'll check this today",
        "createdAt": "2026-01-20T11:15:00Z"
      }
    ],
    "attachments": [],
    "auditLog": [
      {
        "action": "Created",
        "userId": "usr_001",
        "userName": "John Doe",
        "timestamp": "2026-01-20T10:30:00Z"
      },
      {
        "action": "Assigned",
        "userId": "usr_003",
        "userName": "Manager Bob",
        "details": "Assigned to Alice Smith",
        "timestamp": "2026-01-20T11:15:00Z"
      }
    ]
  }
}
```

#### PATCH /api/v1/requests/:requestId
**Description:** Update request (status, priority, assignment)

**Request:**
```json
{
  "status": "In-Progress",
  "assignedTo": "usr_005",
  "priority": "Critical"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "requestId": "REQ-2026-001",
    "status": "In-Progress",
    "assignedTo": "usr_005",
    "priority": "Critical",
    "updatedAt": "2026-01-20T12:00:00Z"
  }
}
```

#### DELETE /api/v1/requests/:requestId
**Description:** Delete request (Admin only, Draft status only)

**Response (200):**
```json
{
  "success": true,
  "message": "Request deleted successfully"
}
```

---

### 2.4 Comment APIs

#### POST /api/v1/requests/:requestId/comments
**Description:** Add comment to request

**Request:**
```json
{
  "text": "I've ordered the replacement part"
}
```

**Response (201):**
```json
{
  "success": true,
  "data": {
    "commentId": "cmt_002",
    "requestId": "REQ-2026-001",
    "userId": "usr_005",
    "userName": "Alice Smith",
    "text": "I've ordered the replacement part",
    "createdAt": "2026-01-20T14:30:00Z"
  }
}
```

#### GET /api/v1/requests/:requestId/comments
**Description:** Get all comments for a request

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "commentId": "cmt_001",
      "userId": "usr_005",
      "userName": "Alice Smith",
      "text": "I'll check this today",
      "createdAt": "2026-01-20T11:15:00Z"
    }
  ]
}
```

---

### 2.5 User Management APIs

#### GET /api/v1/users
**Description:** Get all users (Admin/Manager only)

**Query Parameters:**
- `role` - Filter by role
- `department` - Filter by department

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "userId": "usr_001",
      "name": "John Doe",
      "email": "john.doe@company.com",
      "role": "employee",
      "department": "IT",
      "active": true
    }
  ]
}
```

#### POST /api/v1/users
**Description:** Create new user (Admin only)

**Request:**
```json
{
  "name": "Jane Wilson",
  "email": "jane.wilson@company.com",
  "password": "tempPassword123",
  "role": "technician",
  "department": "IT",
  "skills": ["Hardware", "Networking"]
}
```

**Response (201):**
```json
{
  "success": true,
  "data": {
    "userId": "usr_010",
    "name": "Jane Wilson",
    "email": "jane.wilson@company.com",
    "role": "technician",
    "department": "IT",
    "active": true
  }
}
```

#### PATCH /api/v1/users/:userId
**Description:** Update user details

**Request:**
```json
{
  "role": "manager",
  "department": "Operations"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "userId": "usr_010",
    "role": "manager",
    "department": "Operations",
    "updatedAt": "2026-01-20T15:00:00Z"
  }
}
```

---

### 2.6 Category & Configuration APIs

#### GET /api/v1/categories
**Description:** Get all categories and subcategories

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "categoryId": "cat_001",
      "name": "IT",
      "subCategories": ["Hardware", "Software", "Network", "Access"],
      "active": true
    },
    {
      "categoryId": "cat_002",
      "name": "HR",
      "subCategories": ["Onboarding", "Benefits", "Payroll", "Training"],
      "active": true
    }
  ]
}
```

#### POST /api/v1/categories
**Description:** Create new category (Admin only)

**Request:**
```json
{
  "name": "Facilities",
  "subCategories": ["Maintenance", "Cleaning", "Security"]
}
```

**Response (201):**
```json
{
  "success": true,
  "data": {
    "categoryId": "cat_003",
    "name": "Facilities",
    "subCategories": ["Maintenance", "Cleaning", "Security"],
    "active": true
  }
}
```

---

### 2.7 Dashboard & Analytics APIs

#### GET /api/v1/dashboard/my-stats
**Description:** Get personal dashboard statistics

**Response (200):**
```json
{
  "success": true,
  "data": {
    "activeRequests": 3,
    "pendingRequests": 1,
    "completedRequests": 12,
    "avgResolutionTime": "2.5 days",
    "recentRequests": [
      {
        "requestId": "REQ-2026-001",
        "title": "Laptop screen replacement needed",
        "status": "In-Progress",
        "createdAt": "2026-01-20T10:30:00Z"
      }
    ]
  }
}
```

#### GET /api/v1/dashboard/team-stats
**Description:** Get team/department statistics (Manager only)

**Response (200):**
```json
{
  "success": true,
  "data": {
    "totalRequests": 156,
    "openRequests": 23,
    "avgResolutionTime": "3.2 days",
    "slaCompliance": 92.5,
    "requestsByStatus": {
      "Submitted": 5,
      "Assigned": 8,
      "In-Progress": 10,
      "Resolved": 120,
      "Closed": 13
    },
    "requestsByPriority": {
      "Low": 45,
      "Normal": 78,
      "High": 28,
      "Critical": 5
    },
    "topTechnicians": [
      {
        "userId": "usr_005",
        "name": "Alice Smith",
        "resolvedCount": 34,
        "avgRating": 4.6
      }
    ]
  }
}
```

#### GET /api/v1/reports/export
**Description:** Export requests as CSV

**Query Parameters:**
- `startDate` - Start date filter
- `endDate` - End date filter
- `status` - Status filter
- `category` - Category filter

**Response (200):**
```csv
Request ID,Title,Status,Priority,Category,Created By,Created At,Assigned To,Resolved At
REQ-2026-001,Laptop screen replacement,In-Progress,High,IT,John Doe,2026-01-20,Alice Smith,
```

---

### 2.8 Feedback APIs

#### POST /api/v1/requests/:requestId/feedback
**Description:** Submit feedback for resolved request

**Request:**
```json
{
  "rating": 5,
  "comment": "Excellent service, fixed quickly!"
}
```

**Response (201):**
```json
{
  "success": true,
  "data": {
    "feedbackId": "fb_001",
    "requestId": "REQ-2026-001",
    "rating": 5,
    "comment": "Excellent service, fixed quickly!",
    "createdAt": "2026-01-21T09:00:00Z"
  }
}
```

---

## 3. Data Model

### 3.1 User Schema

```javascript
{
  userId: String,           // Unique ID: "usr_001"
  name: String,             // "John Doe"
  email: String,            // "john.doe@company.com" (unique)
  password: String,         // Hashed password
  role: String,             // "employee" | "technician" | "manager" | "admin"
  department: String,       // "IT" | "HR" | "Facilities" | "Operations"
  skills: Array<String>,    // ["Hardware", "Networking"] (for technicians)
  active: Boolean,          // true | false
  createdAt: Date,          // ISO 8601 timestamp
  updatedAt: Date           // ISO 8601 timestamp
}
```

### 3.2 Request Schema

```javascript
{
  requestId: String,            // Unique ID: "REQ-2026-001"
  title: String,                // "Laptop screen replacement needed"
  description: String,          // Detailed description
  status: String,               // "Draft" | "Submitted" | "Assigned" | "In-Progress" | "Resolved" | "Closed" | "Rejected"
  priority: String,             // "Low" | "Normal" | "High" | "Critical"
  category: String,             // "IT" | "HR" | "Facilities" | "Operations"
  subCategory: String,          // "Hardware" | "Software" | etc.
  department: String,           // Department of requester
  createdBy: String,            // User ID who created request
  createdByName: String,        // Cached name for performance
  createdByEmail: String,       // Cached email
  assignedTo: String,           // User ID of assigned technician (nullable)
  assignedToName: String,       // Cached name
  approvedBy: String,           // User ID of approver (nullable)
  dueDate: Date,                // SLA deadline
  resolvedAt: Date,             // Resolution timestamp (nullable)
  closedAt: Date,               // Close timestamp (nullable)
  createdAt: Date,              // Creation timestamp
  updatedAt: Date,              // Last update timestamp
  customFields: Object,         // Dynamic fields based on category
  attachments: Array,           // Array of attachment objects
  comments: Array,              // Array of comment objects
  auditLog: Array               // Array of audit log entries
}
```

### 3.3 Comment Schema

```javascript
{
  commentId: String,        // Unique ID: "cmt_001"
  requestId: String,        // Associated request ID
  userId: String,           // Commenter user ID
  userName: String,         // Cached name
  text: String,             // Comment text
  createdAt: Date           // Timestamp
}
```

### 3.4 Category Schema

```javascript
{
  categoryId: String,           // Unique ID: "cat_001"
  name: String,                 // "IT"
  description: String,          // Category description
  subCategories: Array<String>, // ["Hardware", "Software", "Network"]
  customFields: Array,          // Dynamic field definitions
  active: Boolean,              // true | false
  createdAt: Date,
  updatedAt: Date
}
```

### 3.5 Feedback Schema

```javascript
{
  feedbackId: String,       // Unique ID: "fb_001"
  requestId: String,        // Associated request ID
  userId: String,           // User who gave feedback
  rating: Number,           // 1-5 stars
  comment: String,          // Optional feedback text
  createdAt: Date           // Timestamp
}
```

### 3.6 Audit Log Entry Schema

```javascript
{
  action: String,           // "Created" | "Updated" | "Assigned" | "Resolved" | "Closed"
  userId: String,           // User who performed action
  userName: String,         // Cached name
  details: String,          // Additional details
  timestamp: Date,          // ISO 8601 timestamp
  changes: Object           // Before/after values for updates
}
```

---

## 4. Folder Structure

```
SSRMS/
├── .github/
│   └── instructions/
│       └── copilot.instructions.md
├── docs/
│   ├── FRD.md
│   ├── TSD.md
│   └── API.md
├── src/
│   ├── config/
│   │   └── app.config.js          # App configuration
│   ├── controllers/
│   │   ├── authController.js      # Authentication logic
│   │   ├── requestController.js   # Request management logic
│   │   ├── userController.js      # User management logic
│   │   ├── categoryController.js  # Category management
│   │   ├── commentController.js   # Comment management
│   │   ├── dashboardController.js # Dashboard & analytics
│   │   └── feedbackController.js  # Feedback management
│   ├── middleware/
│   │   ├── authMiddleware.js      # Authentication checks
│   │   ├── rbacMiddleware.js      # Role-based access control
│   │   ├── validationMiddleware.js # Input validation
│   │   └── errorMiddleware.js     # Error handling
│   ├── models/
│   │   ├── userModel.js           # User data model
│   │   ├── requestModel.js        # Request data model
│   │   ├── categoryModel.js       # Category data model
│   │   ├── commentModel.js        # Comment data model
│   │   └── feedbackModel.js       # Feedback data model
│   ├── routes/
│   │   ├── authRoutes.js          # Auth endpoints
│   │   ├── requestRoutes.js       # Request endpoints
│   │   ├── userRoutes.js          # User endpoints
│   │   ├── categoryRoutes.js      # Category endpoints
│   │   ├── commentRoutes.js       # Comment endpoints
│   │   ├── dashboardRoutes.js     # Dashboard endpoints
│   │   └── feedbackRoutes.js      # Feedback endpoints
│   ├── services/
│   │   ├── authService.js         # Business logic for auth
│   │   ├── requestService.js      # Business logic for requests
│   │   ├── userService.js         # Business logic for users
│   │   ├── notificationService.js # Email/notification logic
│   │   └── slaService.js          # SLA calculation logic
│   ├── utils/
│   │   ├── logger.js              # Logging utility
│   │   ├── validators.js          # Input validators
│   │   ├── dateUtils.js           # Date utilities
│   │   └── idGenerator.js         # ID generation utility
│   ├── data/
│   │   └── storage.js             # In-memory data storage
│   └── app.js                     # Express app setup
├── public/
│   ├── css/
│   │   ├── styles.css             # Main stylesheet
│   │   ├── dashboard.css          # Dashboard styles
│   │   └── forms.css              # Form styles
│   ├── js/
│   │   ├── app.js                 # Main JS entry
│   │   ├── auth.js                # Authentication client
│   │   ├── requests.js            # Request management client
│   │   ├── dashboard.js           # Dashboard client
│   │   └── utils.js               # Client utilities
│   ├── images/
│   │   └── logo.png
│   └── index.html                 # Landing page
├── tests/
│   ├── unit/
│   │   ├── controllers/
│   │   │   ├── authController.test.js
│   │   │   ├── requestController.test.js
│   │   │   └── userController.test.js
│   │   ├── services/
│   │   │   ├── authService.test.js
│   │   │   ├── requestService.test.js
│   │   │   └── slaService.test.js
│   │   └── utils/
│   │       ├── validators.test.js
│   │       └── dateUtils.test.js
│   ├── integration/
│   │   ├── auth.test.js           # Auth API tests
│   │   ├── requests.test.js       # Request API tests
│   │   ├── users.test.js          # User API tests
│   │   └── dashboard.test.js      # Dashboard API tests
│   └── fixtures/
│       ├── users.js               # Test data: users
│       ├── requests.js            # Test data: requests
│       └── categories.js          # Test data: categories
├── scripts/
│   ├── seed.js                    # Seed demo data
│   └── resetData.js               # Reset in-memory data
├── .gitignore
├── package.json
├── package-lock.json
├── jest.config.js
├── README.md
└── server.js                      # Server entry point
```

---

## 5. Testing Approach

### 5.1 Testing Strategy

| Test Type | Framework | Coverage Target | Purpose |
|-----------|-----------|-----------------|---------|
| **Unit Tests** | Jest | 80%+ | Test individual functions and modules |
| **Integration Tests** | Jest + Supertest | 90%+ | Test API endpoints end-to-end |
| **Smoke Tests** | Manual | 100% critical paths | Verify core functionality works |

### 5.2 Unit Testing

**Scope:** Controllers, Services, Utils

**Example - Request Service Unit Test:**
```javascript
// tests/unit/services/requestService.test.js
const requestService = require('../../../src/services/requestService');

describe('RequestService', () => {
  describe('createRequest', () => {
    it('should create a new request with valid data', () => {
      const requestData = {
        title: 'Test Request',
        description: 'Test Description',
        category: 'IT',
        priority: 'High',
        createdBy: 'usr_001'
      };
      
      const result = requestService.createRequest(requestData);
      
      expect(result.success).toBe(true);
      expect(result.data.requestId).toMatch(/REQ-\d{4}-\d{3}/);
      expect(result.data.status).toBe('Submitted');
    });

    it('should reject request with missing title', () => {
      const requestData = {
        description: 'Test Description',
        category: 'IT'
      };
      
      expect(() => requestService.createRequest(requestData))
        .toThrow('Title is required');
    });
  });

  describe('updateRequestStatus', () => {
    it('should update request status successfully', () => {
      const result = requestService.updateRequestStatus(
        'REQ-2026-001',
        'In-Progress',
        'usr_005'
      );
      
      expect(result.success).toBe(true);
      expect(result.data.status).toBe('In-Progress');
    });

    it('should prevent invalid status transitions', () => {
      expect(() => 
        requestService.updateRequestStatus('REQ-2026-001', 'InvalidStatus', 'usr_005')
      ).toThrow('Invalid status');
    });
  });
});
```

### 5.3 Integration Testing

**Scope:** API Endpoints (Full Request/Response Cycle)

**Example - Request API Integration Test:**
```javascript
// tests/integration/requests.test.js
const request = require('supertest');
const app = require('../../src/app');

describe('Request APIs', () => {
  let authToken;
  let testRequestId;

  beforeAll(async () => {
    // Login and get auth token
    const response = await request(app)
      .post('/api/v1/auth/login')
      .send({
        email: 'john.doe@company.com',
        password: 'password123'
      });
    
    authToken = response.body.token;
  });

  describe('POST /api/v1/requests', () => {
    it('should create a new request', async () => {
      const response = await request(app)
        .post('/api/v1/requests')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          title: 'Test Request',
          description: 'Integration test request',
          category: 'IT',
          priority: 'Normal'
        })
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.requestId).toBeDefined();
      expect(response.body.data.status).toBe('Submitted');
      
      testRequestId = response.body.data.requestId;
    });

    it('should return 400 for missing required fields', async () => {
      const response = await request(app)
        .post('/api/v1/requests')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          description: 'Missing title'
        })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('title');
    });

    it('should return 401 without authentication', async () => {
      await request(app)
        .post('/api/v1/requests')
        .send({
          title: 'Test Request',
          category: 'IT'
        })
        .expect(401);
    });
  });

  describe('GET /api/v1/requests/:requestId', () => {
    it('should get request by ID', async () => {
      const response = await request(app)
        .get(`/api/v1/requests/${testRequestId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.requestId).toBe(testRequestId);
    });

    it('should return 404 for non-existent request', async () => {
      await request(app)
        .get('/api/v1/requests/REQ-9999-999')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(404);
    });
  });

  describe('PATCH /api/v1/requests/:requestId', () => {
    it('should update request status', async () => {
      const response = await request(app)
        .patch(`/api/v1/requests/${testRequestId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          status: 'In-Progress'
        })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.status).toBe('In-Progress');
    });
  });

  describe('GET /api/v1/requests', () => {
    it('should list all requests with pagination', async () => {
      const response = await request(app)
        .get('/api/v1/requests')
        .query({ page: 1, limit: 10 })
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.requests).toBeInstanceOf(Array);
      expect(response.body.data.pagination).toBeDefined();
    });

    it('should filter requests by status', async () => {
      const response = await request(app)
        .get('/api/v1/requests')
        .query({ status: 'Submitted' })
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      response.body.data.requests.forEach(req => {
        expect(req.status).toBe('Submitted');
      });
    });
  });
});
```

### 5.4 Test Data Fixtures

**Example - User Fixtures:**
```javascript
// tests/fixtures/users.js
module.exports = {
  employee: {
    userId: 'usr_001',
    name: 'John Doe',
    email: 'john.doe@company.com',
    password: 'hashedPassword123',
    role: 'employee',
    department: 'IT',
    active: true
  },
  
  technician: {
    userId: 'usr_005',
    name: 'Alice Smith',
    email: 'alice.smith@company.com',
    password: 'hashedPassword123',
    role: 'technician',
    department: 'IT',
    skills: ['Hardware', 'Networking'],
    active: true
  },
  
  manager: {
    userId: 'usr_003',
    name: 'Bob Manager',
    email: 'bob.manager@company.com',
    password: 'hashedPassword123',
    role: 'manager',
    department: 'IT',
    active: true
  },
  
  admin: {
    userId: 'usr_999',
    name: 'Admin User',
    email: 'admin@company.com',
    password: 'hashedPassword123',
    role: 'admin',
    department: 'Administration',
    active: true
  }
};
```

### 5.5 Jest Configuration

```javascript
// jest.config.js
module.exports = {
  testEnvironment: 'node',
  coverageDirectory: 'coverage',
  collectCoverageFrom: [
    'src/**/*.js',
    '!src/data/storage.js',
    '!src/config/**'
  ],
  coverageThreshold: {
    global: {
      branches: 80,
      functions: 80,
      lines: 80,
      statements: 80
    }
  },
  testMatch: [
    '**/tests/**/*.test.js'
  ],
  setupFilesAfterEnv: ['./tests/setup.js'],
  verbose: true
};
```

### 5.6 Testing Checklist

#### API Testing
- ✅ All endpoints tested with valid inputs
- ✅ All endpoints tested with invalid inputs (400 errors)
- ✅ Authentication required endpoints tested without auth (401 errors)
- ✅ RBAC tested - unauthorized role access (403 errors)
- ✅ Non-existent resource access (404 errors)
- ✅ Pagination tested
- ✅ Filtering and sorting tested
- ✅ Concurrent request handling tested

#### Business Logic Testing
- ✅ Request creation with all fields
- ✅ Status transition validation (FSM)
- ✅ Assignment logic (auto-assignment rules)
- ✅ SLA calculation
- ✅ Notification triggers
- ✅ Audit log generation

#### Edge Cases
- ✅ Empty request list
- ✅ Large dataset pagination (1000+ items)
- ✅ Duplicate email registration
- ✅ Invalid date formats
- ✅ SQL injection attempts (even with in-memory, validate)
- ✅ XSS prevention in comments

---

## 6. Security Considerations

### 6.1 Authentication & Authorization

| Feature | Implementation |
|---------|----------------|
| **Password Storage** | bcrypt hashing (10 rounds) |
| **Session Management** | HTTP-only cookies, 24-hour expiry |
| **RBAC** | Middleware checks user role before controller execution |
| **API Token** | Session token in cookie, validated on each request |

### 6.2 Input Validation

- All request bodies validated using middleware
- SQL injection prevention (even for future DB migration)
- XSS prevention: sanitize HTML in comments/descriptions
- File upload validation: type, size, malware scan (Phase 2)

### 6.3 Rate Limiting

```javascript
// Apply to all API routes
const rateLimit = require('express-rate-limit');

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // 100 requests per window
  message: 'Too many requests, please try again later'
});

app.use('/api/', apiLimiter);
```

---

## 7. Error Handling

### 7.1 Standard Error Response Format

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

### 7.2 Error Codes

| Code | HTTP Status | Description |
|------|-------------|-------------|
| `VALIDATION_ERROR` | 400 | Invalid input data |
| `UNAUTHORIZED` | 401 | Authentication required |
| `FORBIDDEN` | 403 | Insufficient permissions |
| `NOT_FOUND` | 404 | Resource not found |
| `DUPLICATE_ENTRY` | 409 | Resource already exists |
| `SERVER_ERROR` | 500 | Internal server error |

---

## 8. Performance Optimization

### 8.1 Caching Strategy (Phase 2)

- Cache category list (rarely changes)
- Cache user list for dropdowns
- Cache dashboard statistics (5-minute TTL)

### 8.2 Database Indexing (Future)

When migrating to persistent DB:
- Index on `requestId`, `createdBy`, `assignedTo`, `status`, `category`
- Composite index on `(status, priority, createdAt)` for common queries

### 8.3 Pagination

- Default: 20 items per page
- Max: 100 items per page
- Use offset-based pagination for simplicity

---

## 9. Deployment Architecture

### 9.1 Phase 1 Deployment (Demo)

```
┌─────────────────────────────────────┐
│        Node.js Server               │
│     (Express + In-Memory)           │
│                                     │
│  Port: 3000                         │
│  Process: PM2 or nodemon            │
│  Static Files: /public              │
└─────────────────────────────────────┘
```

### 9.2 Environment Variables

```bash
NODE_ENV=production
PORT=3000
SESSION_SECRET=your_secret_key_here
COOKIE_MAX_AGE=86400000
LOG_LEVEL=info
```

### 9.3 Startup Commands

```bash
# Development
npm run dev

# Production
npm start

# Testing
npm test
npm run test:coverage
```

---

## 10. Migration Path (Future Phases)

### Phase 2: Persistent Database
- Migrate from in-memory to PostgreSQL/MongoDB
- Add database migrations
- Connection pooling
- Transaction support

### Phase 3: Microservices
- Split into: Auth Service, Request Service, Notification Service
- API Gateway (Kong/NGINX)
- Message queue (RabbitMQ/Redis)

### Phase 4: Cloud Deployment
- Container orchestration (Kubernetes)
- Load balancing
- Auto-scaling
- Distributed caching (Redis)

---

## Document History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | 2026-01-20 | Development Team | Initial TSD creation |

---

**Next Steps:**
1. Review and approve TSD
2. Set up project repository structure
3. Implement API endpoints (Sprint 1)
4. Build frontend UI (Sprint 2)
5. Write test suites (Sprint 3)
6. Deploy demo environment (Sprint 4)
