/**
 * Unit Tests - Request Service
 * Tests the business logic layer for service requests
 */

const requestService = require('../../src/services/requestService');
const { resetStorage } = require('../../src/data/storage');

describe('RequestService', () => {
  beforeEach(() => {
    resetStorage();
  });

  describe('createRequest', () => {
    it('should create a request with valid data', () => {
      const requestData = {
        title: 'Test Request',
        description: 'Test Description',
        category: 'IT',
        priority: 'High',
      };

      const result = requestService.createRequest(requestData);

      expect(result.requestId).toMatch(/^REQ-\d{4}-\d{3}$/);
      expect(result.title).toBe(requestData.title);
      expect(result.status).toBe('Submitted');
      expect(result.auditLog).toHaveLength(1);
    });

    it('should generate unique request IDs', () => {
      const requestData = {
        title: 'Test',
        description: 'Test',
        category: 'IT',
      };

      const result1 = requestService.createRequest(requestData);
      const result2 = requestService.createRequest(requestData);

      expect(result1.requestId).not.toBe(result2.requestId);
    });

    it('should apply default priority when not specified', () => {
      const requestData = {
        title: 'Test',
        description: 'Test',
        category: 'IT',
      };

      const result = requestService.createRequest(requestData);

      expect(result.priority).toBe('Normal');
    });

    it('should calculate due date based on priority', () => {
      const criticalRequest = {
        title: 'Critical',
        description: 'Test',
        category: 'IT',
        priority: 'Critical',
      };

      const result = requestService.createRequest(criticalRequest);
      const createdAt = new Date(result.createdAt);
      const dueDate = new Date(result.dueDate);
      const daysDiff = Math.ceil((dueDate - createdAt) / (1000 * 60 * 60 * 24));

      expect(daysDiff).toBeLessThanOrEqual(1); // Critical = 1 day SLA
    });
  });

  describe('getAllRequests', () => {
    beforeEach(() => {
      // Create test requests
      requestService.createRequest({ title: 'Test 1', description: 'Desc 1', category: 'IT', priority: 'High' });
      requestService.createRequest({ title: 'Test 2', description: 'Desc 2', category: 'HR', priority: 'Low' });
      requestService.createRequest({ title: 'Test 3', description: 'Desc 3', category: 'IT', priority: 'Normal' });
    });

    it('should return all requests', () => {
      const result = requestService.getAllRequests();

      expect(result.requests).toHaveLength(3);
      expect(result.pagination.total).toBe(3);
    });

    it('should filter by status', () => {
      const result = requestService.getAllRequests({ status: 'Submitted' });

      expect(result.requests.every(r => r.status === 'Submitted')).toBe(true);
    });

    it('should filter by priority', () => {
      const result = requestService.getAllRequests({ priority: 'High' });

      expect(result.requests).toHaveLength(1);
      expect(result.requests[0].priority).toBe('High');
    });

    it('should filter by category', () => {
      const result = requestService.getAllRequests({ category: 'IT' });

      expect(result.requests).toHaveLength(2);
      expect(result.requests.every(r => r.category === 'IT')).toBe(true);
    });

    it('should support pagination', () => {
      const result = requestService.getAllRequests({ page: 1, limit: 2 });

      expect(result.requests).toHaveLength(2);
      expect(result.pagination.page).toBe(1);
      expect(result.pagination.totalPages).toBe(2);
    });
  });

  describe('getRequestById', () => {
    it('should return request by ID', () => {
      const created = requestService.createRequest({
        title: 'Test',
        description: 'Test',
        category: 'IT',
      });

      const result = requestService.getRequestById(created.requestId);

      expect(result).toBeDefined();
      expect(result.requestId).toBe(created.requestId);
    });

    it('should return null for non-existent ID', () => {
      const result = requestService.getRequestById('REQ-9999-999');

      expect(result).toBeNull();
    });
  });

  describe('updateRequestStatus', () => {
    let requestId;

    beforeEach(() => {
      const created = requestService.createRequest({
        title: 'Test',
        description: 'Test',
        category: 'IT',
      });
      requestId = created.requestId;
    });

    it('should update request status', () => {
      const result = requestService.updateRequestStatus(requestId, 'In-Progress');

      expect(result).toBeDefined();
      expect(result.status).toBe('In-Progress');
    });

    it('should throw error for invalid status', () => {
      expect(() => {
        requestService.updateRequestStatus(requestId, 'InvalidStatus');
      }).toThrow('Invalid status');
    });

    it('should return null for non-existent request', () => {
      const result = requestService.updateRequestStatus('REQ-9999-999', 'In-Progress');

      expect(result).toBeNull();
    });

    it('should set resolvedAt when status becomes Resolved', () => {
      const result = requestService.updateRequestStatus(requestId, 'Resolved');

      expect(result.resolvedAt).toBeDefined();
      expect(result.resolvedAt).not.toBeNull();
    });

    it('should set closedAt when status becomes Closed', () => {
      const result = requestService.updateRequestStatus(requestId, 'Closed');

      expect(result.closedAt).toBeDefined();
      expect(result.closedAt).not.toBeNull();
    });
  });

  describe('updateRequest', () => {
    let requestId;

    beforeEach(() => {
      const created = requestService.createRequest({
        title: 'Test',
        description: 'Test',
        category: 'IT',
      });
      requestId = created.requestId;
    });

    it('should update multiple fields', () => {
      const result = requestService.updateRequest(requestId, {
        status: 'Assigned',
        priority: 'Critical',
        assignedTo: 'usr_005',
      });

      expect(result.status).toBe('Assigned');
      expect(result.priority).toBe('Critical');
      expect(result.assignedTo).toBe('usr_005');
    });

    it('should return null for non-existent request', () => {
      const result = requestService.updateRequest('REQ-9999-999', { status: 'Assigned' });

      expect(result).toBeNull();
    });
  });

  describe('deleteRequest', () => {
    it('should delete Draft request', () => {
      const created = requestService.createRequest({
        title: 'Test',
        description: 'Test',
        category: 'IT',
      });

      // Update to Draft
      requestService.updateRequestStatus(created.requestId, 'Draft');

      const result = requestService.deleteRequest(created.requestId);

      expect(result).toBe(true);
      expect(requestService.getRequestById(created.requestId)).toBeNull();
    });

    it('should throw error when deleting non-Draft request', () => {
      const created = requestService.createRequest({
        title: 'Test',
        description: 'Test',
        category: 'IT',
      });

      expect(() => {
        requestService.deleteRequest(created.requestId);
      }).toThrow('Only Draft requests');
    });

    it('should return false for non-existent request', () => {
      const result = requestService.deleteRequest('REQ-9999-999');

      expect(result).toBe(false);
    });
  });
});
