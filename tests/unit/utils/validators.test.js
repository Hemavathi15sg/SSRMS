/**
 * Unit Tests - Validators
 * Tests input validation utilities
 */

const {
  validateRequestCreate,
  validateRequestStatus,
  validateRequestPriority,
  validatePagination,
  sanitizeString,
} = require('../../src/utils/validators');

describe('Validators', () => {
  describe('validateRequestCreate', () => {
    it('should validate correct request data', () => {
      const data = {
        title: 'Test Request',
        description: 'Test Description',
        category: 'IT',
        priority: 'High',
      };

      const result = validateRequestCreate(data);

      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should reject missing title', () => {
      const data = {
        description: 'Test',
        category: 'IT',
      };

      const result = validateRequestCreate(data);

      expect(result.isValid).toBe(false);
      expect(result.errors.some(e => e.field === 'title')).toBe(true);
    });

    it('should reject empty title', () => {
      const data = {
        title: '   ',
        description: 'Test',
        category: 'IT',
      };

      const result = validateRequestCreate(data);

      expect(result.isValid).toBe(false);
    });

    it('should reject title exceeding max length', () => {
      const data = {
        title: 'A'.repeat(201),
        description: 'Test',
        category: 'IT',
      };

      const result = validateRequestCreate(data);

      expect(result.isValid).toBe(false);
    });

    it('should reject invalid category', () => {
      const data = {
        title: 'Test',
        description: 'Test',
        category: 'InvalidCategory',
      };

      const result = validateRequestCreate(data);

      expect(result.isValid).toBe(false);
      expect(result.errors.some(e => e.field === 'category')).toBe(true);
    });

    it('should reject invalid priority', () => {
      const data = {
        title: 'Test',
        description: 'Test',
        category: 'IT',
        priority: 'InvalidPriority',
      };

      const result = validateRequestCreate(data);

      expect(result.isValid).toBe(false);
    });
  });

  describe('validateRequestStatus', () => {
    it('should validate correct status', () => {
      const result = validateRequestStatus('In-Progress');

      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should reject invalid status', () => {
      const result = validateRequestStatus('InvalidStatus');

      expect(result.isValid).toBe(false);
      expect(result.errors.some(e => e.field === 'status')).toBe(true);
    });

    it('should reject missing status', () => {
      const result = validateRequestStatus();

      expect(result.isValid).toBe(false);
    });
  });

  describe('validateRequestPriority', () => {
    it('should validate correct priority', () => {
      const result = validateRequestPriority('Critical');

      expect(result.isValid).toBe(true);
    });

    it('should reject invalid priority', () => {
      const result = validateRequestPriority('InvalidPriority');

      expect(result.isValid).toBe(false);
    });
  });

  describe('validatePagination', () => {
    it('should validate and sanitize correct pagination', () => {
      const result = validatePagination(2, 50);

      expect(result.isValid).toBe(true);
      expect(result.sanitized.page).toBe(2);
      expect(result.sanitized.limit).toBe(50);
    });

    it('should apply default values for invalid input', () => {
      const result = validatePagination('invalid', -5);

      expect(result.sanitized.page).toBe(1);
      expect(result.sanitized.limit).toBe(20);
    });

    it('should enforce max limit', () => {
      const result = validatePagination(1, 200);

      expect(result.sanitized.limit).toBe(100);
    });

    it('should enforce min page', () => {
      const result = validatePagination(0, 20);

      expect(result.sanitized.page).toBe(1);
    });
  });

  describe('sanitizeString', () => {
    it('should sanitize HTML tags', () => {
      const input = '<script>alert("XSS")</script>Hello';
      const result = sanitizeString(input);

      expect(result).not.toContain('<script>');
      expect(result).toContain('&lt;');
    });

    it('should trim whitespace', () => {
      const result = sanitizeString('  Hello  ');

      expect(result).toBe('Hello');
    });

    it('should handle non-string input', () => {
      expect(sanitizeString(123)).toBe(123);
      expect(sanitizeString(null)).toBe(null);
    });
  });
});
