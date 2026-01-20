/**
 * Test Fixtures - Requests
 * Sample data for testing service requests
 */

const validRequest = {
  title: 'Test Request - Laptop Repair',
  description: 'The laptop screen is cracked and needs immediate repair',
  category: 'IT',
  subCategory: 'Hardware',
  priority: 'High',
  department: 'Engineering',
};

const minimalRequest = {
  title: 'Minimal Test Request',
  description: 'This is a minimal request with only required fields',
  category: 'HR',
};

const criticalRequest = {
  title: 'Critical Server Issue',
  description: 'Production server is down and needs immediate attention',
  category: 'IT',
  subCategory: 'Network',
  priority: 'Critical',
  department: 'Operations',
};

const lowPriorityRequest = {
  title: 'Office Supply Request',
  description: 'Need more sticky notes and pens',
  category: 'Operations',
  subCategory: 'Procurement',
  priority: 'Low',
  department: 'Administration',
};

const invalidRequests = {
  missingTitle: {
    description: 'Request without title',
    category: 'IT',
  },
  missingDescription: {
    title: 'Request without description',
    category: 'IT',
  },
  missingCategory: {
    title: 'Request without category',
    description: 'This request is missing a category',
  },
  invalidCategory: {
    title: 'Invalid Category Request',
    description: 'This request has an invalid category',
    category: 'InvalidCategory',
  },
  invalidPriority: {
    title: 'Invalid Priority Request',
    description: 'This request has an invalid priority',
    category: 'IT',
    priority: 'InvalidPriority',
  },
  emptyTitle: {
    title: '',
    description: 'Request with empty title',
    category: 'IT',
  },
  emptyDescription: {
    title: 'Empty Description',
    description: '',
    category: 'IT',
  },
  titleTooLong: {
    title: 'A'.repeat(201), // Exceeds 200 character limit
    description: 'Request with too long title',
    category: 'IT',
  },
  descriptionTooLong: {
    title: 'Too Long Description',
    description: 'D'.repeat(2001), // Exceeds 2000 character limit
    category: 'IT',
  },
};

const updateData = {
  validStatusUpdate: {
    status: 'In-Progress',
  },
  validPriorityUpdate: {
    priority: 'Critical',
  },
  validAssignment: {
    assignedTo: 'usr_005',
  },
  multipleUpdates: {
    status: 'Assigned',
    priority: 'High',
    assignedTo: 'usr_005',
  },
  invalidStatus: {
    status: 'InvalidStatus',
  },
  invalidPriority: {
    priority: 'InvalidPriority',
  },
};

module.exports = {
  validRequest,
  minimalRequest,
  criticalRequest,
  lowPriorityRequest,
  invalidRequests,
  updateData,
};
