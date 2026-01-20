/**
 * Integration Tests - Service Request APIs
 * Tests all service request endpoints with success and failure scenarios
 */

const request = require('supertest');
const app = require('../../src/app');
const { resetStorage } = require('../../src/data/storage');
const {
  validRequest,
  minimalRequest,
  criticalRequest,
  lowPriorityRequest,
  invalidRequests,
  updateData,
} = require('../fixtures/requests');

describe('Service Request APIs', () => {
  // Reset storage before each test
  beforeEach(() => {
    resetStorage();
  });

  // ===== POST /api/v1/requests - Create Request =====
  describe('POST /api/v1/requests', () => {
    describe('Success Scenarios', () => {
      it('should create a request with all valid fields', async () => {
        const response = await request(app)
          .post('/api/v1/requests')
          .send(validRequest)
          .expect('Content-Type', /json/)
          .expect(201);

        expect(response.body).toMatchObject({
          success: true,
          message: 'Request created successfully',
        });

        expect(response.body.data).toHaveProperty('requestId');
        expect(response.body.data.requestId).toMatch(/^REQ-\d{4}-\d{3}$/);
        expect(response.body.data.title).toBe(validRequest.title);
        expect(response.body.data.description).toBe(validRequest.description);
        expect(response.body.data.category).toBe(validRequest.category);
        expect(response.body.data.priority).toBe(validRequest.priority);
        expect(response.body.data.status).toBe('Submitted');
        expect(response.body.data).toHaveProperty('createdAt');
        expect(response.body.data).toHaveProperty('dueDate');
        expect(response.body.data).toHaveProperty('auditLog');
        expect(response.body.data.auditLog).toHaveLength(1);
        expect(response.body.data.auditLog[0].action).toBe('Created');
      });

      it('should create a request with only required fields', async () => {
        const response = await request(app)
          .post('/api/v1/requests')
          .send(minimalRequest)
          .expect(201);

        expect(response.body.success).toBe(true);
        expect(response.body.data.title).toBe(minimalRequest.title);
        expect(response.body.data.category).toBe(minimalRequest.category);
        expect(response.body.data.priority).toBe('Normal'); // Default priority
      });

      it('should create a critical priority request', async () => {
        const response = await request(app)
          .post('/api/v1/requests')
          .send(criticalRequest)
          .expect(201);

        expect(response.body.data.priority).toBe('Critical');
        
        // Critical requests should have 1-day SLA
        const createdAt = new Date(response.body.data.createdAt);
        const dueDate = new Date(response.body.data.dueDate);
        const daysDiff = Math.ceil((dueDate - createdAt) / (1000 * 60 * 60 * 24));
        expect(daysDiff).toBeLessThanOrEqual(1);
      });

      it('should create multiple requests and generate unique IDs', async () => {
        const response1 = await request(app)
          .post('/api/v1/requests')
          .send(validRequest)
          .expect(201);

        const response2 = await request(app)
          .post('/api/v1/requests')
          .send(minimalRequest)
          .expect(201);

        expect(response1.body.data.requestId).not.toBe(response2.body.data.requestId);
      });

      it('should sanitize HTML in title and description', async () => {
        const xssRequest = {
          title: '<script>alert("XSS")</script>Test',
          description: '<b>Bold</b> text with <script>bad code</script>',
          category: 'IT',
        };

        const response = await request(app)
          .post('/api/v1/requests')
          .send(xssRequest)
          .expect(201);

        expect(response.body.data.title).not.toContain('<script>');
        expect(response.body.data.description).not.toContain('<script>');
      });
    });

    describe('Validation Failures', () => {
      it('should fail when title is missing', async () => {
        const response = await request(app)
          .post('/api/v1/requests')
          .send(invalidRequests.missingTitle)
          .expect(400);

        expect(response.body.success).toBe(false);
        expect(response.body.error.code).toBe('VALIDATION_ERROR');
        expect(response.body.error.details).toBeDefined();
        expect(response.body.error.details.some(e => e.field === 'title')).toBe(true);
      });

      it('should fail when description is missing', async () => {
        const response = await request(app)
          .post('/api/v1/requests')
          .send(invalidRequests.missingDescription)
          .expect(400);

        expect(response.body.success).toBe(false);
        expect(response.body.error.details.some(e => e.field === 'description')).toBe(true);
      });

      it('should fail when category is missing', async () => {
        const response = await request(app)
          .post('/api/v1/requests')
          .send(invalidRequests.missingCategory)
          .expect(400);

        expect(response.body.success).toBe(false);
        expect(response.body.error.details.some(e => e.field === 'category')).toBe(true);
      });

      it('should fail with invalid category', async () => {
        const response = await request(app)
          .post('/api/v1/requests')
          .send(invalidRequests.invalidCategory)
          .expect(400);

        expect(response.body.success).toBe(false);
        expect(response.body.error.details.some(e => e.field === 'category')).toBe(true);
      });

      it('should fail with invalid priority', async () => {
        const response = await request(app)
          .post('/api/v1/requests')
          .send(invalidRequests.invalidPriority)
          .expect(400);

        expect(response.body.success).toBe(false);
        expect(response.body.error.details.some(e => e.field === 'priority')).toBe(true);
      });

      it('should fail when title is empty', async () => {
        const response = await request(app)
          .post('/api/v1/requests')
          .send(invalidRequests.emptyTitle)
          .expect(400);

        expect(response.body.success).toBe(false);
      });

      it('should fail when description is empty', async () => {
        const response = await request(app)
          .post('/api/v1/requests')
          .send(invalidRequests.emptyDescription)
          .expect(400);

        expect(response.body.success).toBe(false);
      });

      it('should fail when title exceeds max length', async () => {
        const response = await request(app)
          .post('/api/v1/requests')
          .send(invalidRequests.titleTooLong)
          .expect(400);

        expect(response.body.success).toBe(false);
      });

      it('should fail when description exceeds max length', async () => {
        const response = await request(app)
          .post('/api/v1/requests')
          .send(invalidRequests.descriptionTooLong)
          .expect(400);

        expect(response.body.success).toBe(false);
      });
    });
  });

  // ===== GET /api/v1/requests - Get All Requests =====
  describe('GET /api/v1/requests', () => {
    beforeEach(async () => {
      // Create test requests
      await request(app).post('/api/v1/requests').send(validRequest);
      await request(app).post('/api/v1/requests').send(minimalRequest);
      await request(app).post('/api/v1/requests').send(criticalRequest);
    });

    it('should get all requests', async () => {
      const response = await request(app)
        .get('/api/v1/requests')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('requests');
      expect(response.body.data).toHaveProperty('pagination');
      expect(response.body.data.requests).toHaveLength(3);
      expect(response.body.data.pagination.total).toBe(3);
    });

    it('should filter requests by status', async () => {
      const response = await request(app)
        .get('/api/v1/requests?status=Submitted')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.requests.every(r => r.status === 'Submitted')).toBe(true);
    });

    it('should filter requests by priority', async () => {
      const response = await request(app)
        .get('/api/v1/requests?priority=Critical')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.requests.every(r => r.priority === 'Critical')).toBe(true);
    });

    it('should filter requests by category', async () => {
      const response = await request(app)
        .get('/api/v1/requests?category=IT')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.requests.every(r => r.category === 'IT')).toBe(true);
    });

    it('should support pagination', async () => {
      const response = await request(app)
        .get('/api/v1/requests?page=1&limit=2')
        .expect(200);

      expect(response.body.data.requests).toHaveLength(2);
      expect(response.body.data.pagination.page).toBe(1);
      expect(response.body.data.pagination.limit).toBe(2);
    });

    it('should support sorting by createdAt desc (default)', async () => {
      const response = await request(app)
        .get('/api/v1/requests')
        .expect(200);

      const requests = response.body.data.requests;
      for (let i = 0; i < requests.length - 1; i++) {
        const date1 = new Date(requests[i].createdAt);
        const date2 = new Date(requests[i + 1].createdAt);
        expect(date1.getTime()).toBeGreaterThanOrEqual(date2.getTime());
      }
    });

    it('should return empty array when no requests match filter', async () => {
      const response = await request(app)
        .get('/api/v1/requests?status=Resolved')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.requests).toHaveLength(0);
    });
  });

  // ===== GET /api/v1/requests/:requestId - Get Single Request =====
  describe('GET /api/v1/requests/:requestId', () => {
    let createdRequestId;

    beforeEach(async () => {
      const response = await request(app)
        .post('/api/v1/requests')
        .send(validRequest);
      createdRequestId = response.body.data.requestId;
    });

    it('should get a request by ID', async () => {
      const response = await request(app)
        .get(`/api/v1/requests/${createdRequestId}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.requestId).toBe(createdRequestId);
      expect(response.body.data.title).toBe(validRequest.title);
      expect(response.body.data).toHaveProperty('auditLog');
      expect(response.body.data).toHaveProperty('comments');
      expect(response.body.data).toHaveProperty('attachments');
    });

    it('should return 404 for non-existent request', async () => {
      const response = await request(app)
        .get('/api/v1/requests/REQ-9999-999')
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('NOT_FOUND');
    });

    it('should return 400 for invalid request ID format', async () => {
      const response = await request(app)
        .get('/api/v1/requests/invalid-id')
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });
  });

  // ===== PATCH /api/v1/requests/:requestId - Update Request =====
  describe('PATCH /api/v1/requests/:requestId', () => {
    let createdRequestId;

    beforeEach(async () => {
      const response = await request(app)
        .post('/api/v1/requests')
        .send(validRequest);
      createdRequestId = response.body.data.requestId;
    });

    describe('Success Scenarios', () => {
      it('should update request status', async () => {
        const response = await request(app)
          .patch(`/api/v1/requests/${createdRequestId}`)
          .send(updateData.validStatusUpdate)
          .expect(200);

        expect(response.body.success).toBe(true);
        expect(response.body.data.status).toBe('In-Progress');
        expect(response.body.data).toHaveProperty('updatedAt');
      });

      it('should update request priority', async () => {
        const response = await request(app)
          .patch(`/api/v1/requests/${createdRequestId}`)
          .send(updateData.validPriorityUpdate)
          .expect(200);

        expect(response.body.success).toBe(true);
        expect(response.body.data.priority).toBe('Critical');
      });

      it('should assign request to user', async () => {
        const response = await request(app)
          .patch(`/api/v1/requests/${createdRequestId}`)
          .send(updateData.validAssignment)
          .expect(200);

        expect(response.body.success).toBe(true);
        expect(response.body.data.assignedTo).toBe('usr_005');
      });

      it('should update multiple fields at once', async () => {
        const response = await request(app)
          .patch(`/api/v1/requests/${createdRequestId}`)
          .send(updateData.multipleUpdates)
          .expect(200);

        expect(response.body.success).toBe(true);
        expect(response.body.data.status).toBe('Assigned');
        expect(response.body.data.priority).toBe('High');
        expect(response.body.data.assignedTo).toBe('usr_005');
      });

      it('should add audit log entry on update', async () => {
        await request(app)
          .patch(`/api/v1/requests/${createdRequestId}`)
          .send(updateData.validStatusUpdate);

        const getResponse = await request(app)
          .get(`/api/v1/requests/${createdRequestId}`)
          .expect(200);

        expect(getResponse.body.data.auditLog.length).toBeGreaterThan(1);
        expect(getResponse.body.data.auditLog.some(log => log.action === 'Updated')).toBe(true);
      });

      it('should set resolvedAt timestamp when status changes to Resolved', async () => {
        const response = await request(app)
          .patch(`/api/v1/requests/${createdRequestId}`)
          .send({ status: 'Resolved' })
          .expect(200);

        const getResponse = await request(app)
          .get(`/api/v1/requests/${createdRequestId}`);

        expect(getResponse.body.data.resolvedAt).toBeDefined();
        expect(getResponse.body.data.resolvedAt).not.toBeNull();
      });

      it('should set closedAt timestamp when status changes to Closed', async () => {
        const response = await request(app)
          .patch(`/api/v1/requests/${createdRequestId}`)
          .send({ status: 'Closed' })
          .expect(200);

        const getResponse = await request(app)
          .get(`/api/v1/requests/${createdRequestId}`);

        expect(getResponse.body.data.closedAt).toBeDefined();
        expect(getResponse.body.data.closedAt).not.toBeNull();
      });
    });

    describe('Validation Failures', () => {
      it('should fail with invalid status', async () => {
        const response = await request(app)
          .patch(`/api/v1/requests/${createdRequestId}`)
          .send(updateData.invalidStatus)
          .expect(400);

        expect(response.body.success).toBe(false);
        expect(response.body.error.code).toBe('VALIDATION_ERROR');
      });

      it('should fail with invalid priority', async () => {
        const response = await request(app)
          .patch(`/api/v1/requests/${createdRequestId}`)
          .send(updateData.invalidPriority)
          .expect(400);

        expect(response.body.success).toBe(false);
      });

      it('should return 404 for non-existent request', async () => {
        const response = await request(app)
          .patch('/api/v1/requests/REQ-9999-999')
          .send(updateData.validStatusUpdate)
          .expect(404);

        expect(response.body.success).toBe(false);
        expect(response.body.error.code).toBe('NOT_FOUND');
      });

      it('should return 400 for invalid request ID format', async () => {
        const response = await request(app)
          .patch('/api/v1/requests/invalid-id')
          .send(updateData.validStatusUpdate)
          .expect(400);

        expect(response.body.success).toBe(false);
      });
    });
  });

  // ===== DELETE /api/v1/requests/:requestId - Delete Request =====
  describe('DELETE /api/v1/requests/:requestId', () => {
    let draftRequestId;
    let submittedRequestId;

    beforeEach(async () => {
      // Create a Draft request
      const draftResponse = await request(app)
        .post('/api/v1/requests')
        .send({ ...validRequest, status: 'Draft' });
      draftRequestId = draftResponse.body.data.requestId;

      // Update to Draft status (since default is Submitted)
      await request(app)
        .patch(`/api/v1/requests/${draftRequestId}`)
        .send({ status: 'Draft' });

      // Create a Submitted request
      const submittedResponse = await request(app)
        .post('/api/v1/requests')
        .send(validRequest);
      submittedRequestId = submittedResponse.body.data.requestId;
    });

    it('should delete a Draft request', async () => {
      const response = await request(app)
        .delete(`/api/v1/requests/${draftRequestId}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toContain('deleted');

      // Verify it's deleted
      await request(app)
        .get(`/api/v1/requests/${draftRequestId}`)
        .expect(404);
    });

    it('should fail to delete non-Draft request', async () => {
      const response = await request(app)
        .delete(`/api/v1/requests/${submittedRequestId}`)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error.message).toContain('Draft');
    });

    it('should return 404 for non-existent request', async () => {
      const response = await request(app)
        .delete('/api/v1/requests/REQ-9999-999')
        .expect(404);

      expect(response.body.success).toBe(false);
    });

    it('should return 400 for invalid request ID format', async () => {
      const response = await request(app)
        .delete('/api/v1/requests/invalid-id')
        .expect(400);

      expect(response.body.success).toBe(false);
    });
  });

  // ===== Edge Cases and Special Scenarios =====
  describe('Edge Cases', () => {
    it('should handle concurrent request creation', async () => {
      const promises = [];
      for (let i = 0; i < 5; i++) {
        promises.push(
          request(app)
            .post('/api/v1/requests')
            .send({ ...validRequest, title: `Concurrent Request ${i}` })
        );
      }

      const responses = await Promise.all(promises);
      
      responses.forEach(response => {
        expect(response.status).toBe(201);
      });

      // Verify all have unique IDs
      const ids = responses.map(r => r.body.data.requestId);
      const uniqueIds = new Set(ids);
      expect(uniqueIds.size).toBe(5);
    });

    it('should handle empty result set gracefully', async () => {
      const response = await request(app)
        .get('/api/v1/requests?status=NonExistentStatus')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.requests).toHaveLength(0);
    });

    it('should handle large pagination offset', async () => {
      const response = await request(app)
        .get('/api/v1/requests?page=1000&limit=20')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.requests).toHaveLength(0);
    });

    it('should enforce max pagination limit', async () => {
      // Create some requests
      for (let i = 0; i < 5; i++) {
        await request(app).post('/api/v1/requests').send(validRequest);
      }

      const response = await request(app)
        .get('/api/v1/requests?limit=200') // Exceeds max limit of 100
        .expect(200);

      expect(response.body.data.pagination.limit).toBeLessThanOrEqual(100);
    });
  });

  // ===== Health Check =====
  describe('Health Check', () => {
    it('should return server health status', async () => {
      const response = await request(app)
        .get('/health')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body).toHaveProperty('uptime');
      expect(response.body).toHaveProperty('timestamp');
    });
  });
});
