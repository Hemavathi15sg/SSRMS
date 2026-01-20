# Functional Requirements Document (FRD)
## Smart Service Request Management System (SSRMS)

**Project Name:** Smart Service Request Management System  
**Date Created:** January 20, 2026  
**Version:** 1.0  
**Audience:** Internal IT, HR, Facilities, and Operations Teams

---

## 1. System Overview

The Smart Service Request Management System (SSRMS) is an enterprise solution designed to streamline the creation, assignment, tracking, and resolution of internal service requests across multiple business units. The system enables employees to submit requests, track status, and managers to allocate resources efficiently.

---

## 2. Actors

| Actor | Description | Responsibilities |
|-------|-------------|------------------|
| **Employee/Requester** | Internal staff member submitting service requests | Submit requests, track status, provide feedback, add comments |
| **Service Manager** | Manages service request queues and assignments | Review requests, assign to technicians, escalate when needed, close requests |
| **Technician/Service Provider** | Executes and resolves service requests | Accept assignments, update request status, provide resolution details |
| **Admin** | System administrator managing configuration and users | User management, category setup, reporting, system configuration |
| **Approver/Department Head** | Authorizes budget-related or high-priority requests | Approve/reject requests, set priority levels |

---

## 3. Functional Requirements

### 3.1 Request Management

| FR # | Requirement | Priority |
|------|-------------|----------|
| FR-1.1 | Submit new service requests with title, description, category, and priority | High |
| FR-1.2 | Attach files/documents to service requests (max 10MB per file) | Medium |
| FR-1.3 | View request history with full audit trail (creation, updates, status changes) | High |
| FR-1.4 | Search and filter requests by status, category, date, assignee, priority | High |
| FR-1.5 | Add comments and collaborate within request threads | High |
| FR-1.6 | Receive notifications on request status changes (submit/assign/close) | High |

### 3.2 Request Lifecycle

| FR # | Requirement | Priority |
|------|-------------|----------|
| FR-2.1 | Define request statuses: Draft, Submitted, Assigned, In-Progress, Resolved, Closed, Rejected | High |
| FR-2.2 | Assign requests to technicians with auto-assignment rules (skill-based, load-based) | Medium |
| FR-2.3 | Manual reassignment of requests by managers | High |
| FR-2.4 | Set and manage request deadlines/SLAs | Medium |
| FR-2.5 | Escalation workflow for overdue or high-priority requests | Medium |
| FR-2.6 | Bulk status update capability for managers | Low |

### 3.3 Categorization & Classification

| FR # | Requirement | Priority |
|------|-------------|----------|
| FR-3.1 | Support predefined service categories (IT, HR, Facilities, Operations, etc.) | High |
| FR-3.2 | Support subcategories for granular classification | Medium |
| FR-3.3 | Add custom fields based on request category | Medium |
| FR-3.4 | Define priority levels: Low, Normal, High, Critical | High |

### 3.4 Dashboard & Analytics

| FR # | Requirement | Priority |
|------|-------------|----------|
| FR-4.1 | Personal dashboard showing active, pending, and completed requests | High |
| FR-4.2 | Manager dashboard with team request statistics and workload | High |
| FR-4.3 | System-wide analytics: request volume, resolution time, satisfaction | Medium |
| FR-4.4 | Export reports in CSV format | Medium |
| FR-4.5 | Track SLA compliance metrics | Medium |

### 3.5 User & Access Management

| FR # | Requirement | Priority |
|------|-------------|----------|
| FR-5.1 | User authentication with email and password | High |
| FR-5.2 | Role-based access control (RBAC): Requester, Manager, Technician, Admin | High |
| FR-5.3 | Department-based request visibility (requests visible only to assigned department) | High |
| FR-5.4 | User profile management with skill tags for technicians | Medium |

### 3.6 Feedback & Rating

| FR # | Requirement | Priority |
|------|-------------|----------|
| FR-6.1 | Close-out survey with satisfaction rating (1-5 stars) | Medium |
| FR-6.2 | Comments/feedback collection on resolved requests | Medium |
| FR-6.3 | View feedback history per technician | Low |

---

## 4. Non-Functional Requirements

| NFR # | Requirement | Target |
|-------|-------------|--------|
| NFR-1 | **Performance:** API response time under 500ms for 99% of requests | <500ms p99 |
| NFR-2 | **Availability:** System uptime of 99% (excluding maintenance windows) | 99% uptime |
| NFR-3 | **Scalability:** Support up to 10,000 concurrent users without degradation | 10K users |
| NFR-4 | **Data Security:** Encrypt sensitive data at rest and in transit (HTTPS, AES-256) | Bank-grade |
| NFR-5 | **Audit Logging:** All actions logged with timestamp, user, and change details | Complete audit trail |
| NFR-6 | **Backup:** Daily automated backups with 30-day retention | Daily backups |
| NFR-7 | **Usability:** Responsive UI supporting desktop and tablet (mobile-friendly) | Responsive design |
| NFR-8 | **Accessibility:** WCAG 2.1 AA compliance for accessibility standards | AA compliance |
| NFR-9 | **Data Retention:** Archive requests older than 2 years; delete after 7 years | 2yr active, 7yr archive |
| NFR-10 | **Disaster Recovery:** RTO ≤ 4 hours, RPO ≤ 1 hour | RTO/RPO defined |

---

## 5. Assumptions

1. **User Base:** System will be used by 500-2000 internal employees across 4-6 departments
2. **Work Hours:** Primary usage during business hours (9 AM - 5 PM); off-hours usage minimal
3. **Integration:** No external system integrations required in Phase 1; internal database only
4. **Authentication:** Organization has directory service (Active Directory/LDAP) for SSO (future phase)
5. **Department Structure:** Clear hierarchy with department managers and team leads
6. **Browser Support:** Modern browsers (Chrome, Firefox, Safari, Edge) with ES6+ support
7. **Email Notifications:** Email delivery infrastructure available via SMTP
8. **Admin Support:** Dedicated admin team available 4 hours/week for system configuration
9. **Change Management:** User training and documentation will be provided before launch
10. **Data Privacy:** All data stays within organization; no third-party cloud processing

---

## 6. Out of Scope

| Item | Reason |
|------|--------|
| **Mobile Native App** | Phase 1 uses responsive web; native apps may be considered in Phase 2 |
| **Third-party Integrations** | Slack, Teams, Jira integrations deferred to Phase 2 |
| **Advanced AI/ML Features** | Intelligent routing and auto-categorization in roadmap for Phase 2 |
| **Financial/Billing Module** | Cost allocation and billing outside scope; tracked separately |
| **Multi-language Support** | English-only in Phase 1; internationalization planned for Phase 2 |
| **Offline Mode** | System requires active internet connection |
| **External Customer Portal** | System is for internal use only |
| **Video/Screen Sharing** | Not included; escalation to ticketing system when needed |
| **Custom Workflow Engine** | Fixed workflow in Phase 1; customizable workflows in Phase 2 |
| **Advanced Reporting/BI** | Dashboards only; enterprise BI tools can be connected post-Phase 1 |

---

## 7. Success Criteria

- ✅ 80% of internal service requests routed through SSRMS within 3 months
- ✅ Average request resolution time reduced by 30% compared to current process
- ✅ >4.0/5.0 average user satisfaction rating
- ✅ 99.5% system uptime (excluding planned maintenance)
- ✅ Zero critical security incidents in Phase 1

---

## 8. Dependencies

- Node.js backend with Express.js
- In-memory data storage (Phase 1)
- RESTful APIs with proper error handling
- Jest/Supertest for automated testing
- Responsive HTML/CSS/JavaScript frontend

---

## Document History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | 2026-01-20 | System Design Team | Initial FRD creation |

---
