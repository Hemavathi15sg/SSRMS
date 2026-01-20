/**
 * SSRMS Frontend Application
 * Main JavaScript file for handling API interactions and UI updates
 */

// ===== Configuration =====
const API_BASE_URL = 'http://localhost:3001/api/v1';
let currentPage = 1;
let currentFilters = {};

// ===== Sub-categories mapping =====
const subCategories = {
  IT: ['Hardware', 'Software', 'Network', 'Access'],
  HR: ['Onboarding', 'Benefits', 'Payroll', 'Training'],
  Facilities: ['Maintenance', 'Cleaning', 'Security', 'Parking'],
  Operations: ['Procurement', 'Shipping', 'Inventory', 'Vendor']
};

// ===== Initialization =====
document.addEventListener('DOMContentLoaded', () => {
  console.log('🚀 SSRMS Frontend initialized');
  
  // Set up event listeners
  setupEventListeners();
  
  // Load initial data
  loadRequests();
  updateStatistics();
  
  // Set up auto-refresh every 30 seconds
  setInterval(() => {
    loadRequests();
    updateStatistics();
  }, 30000);
});

// ===== Event Listeners Setup =====
function setupEventListeners() {
  // Form submission
  document.getElementById('createRequestForm').addEventListener('submit', handleCreateRequest);
  
  // Category change - update subcategories
  document.getElementById('category').addEventListener('change', updateSubCategories);
  
  // Update status form submission
  document.getElementById('updateStatusForm').addEventListener('submit', handleUpdateStatus);
  
  // Close modal on outside click
  window.addEventListener('click', (event) => {
    const modal = document.getElementById('requestModal');
    const updateModal = document.getElementById('updateStatusModal');
    if (event.target === modal) {
      closeModal();
    }
    if (event.target === updateModal) {
      closeUpdateModal();
    }
  });
}

// ===== Update Sub-categories =====
function updateSubCategories() {
  const category = document.getElementById('category').value;
  const subCategorySelect = document.getElementById('subCategory');
  
  // Clear existing options
  subCategorySelect.innerHTML = '<option value="">Select sub-category</option>';
  
  // Add new options based on category
  if (category && subCategories[category]) {
    subCategories[category].forEach(sub => {
      const option = document.createElement('option');
      option.value = sub;
      option.textContent = sub;
      subCategorySelect.appendChild(option);
    });
  }
}

// ===== API Functions =====

/**
 * Create a new service request
 */
async function handleCreateRequest(event) {
  event.preventDefault();
  
  const formData = new FormData(event.target);
  const requestData = {
    title: formData.get('title'),
    description: formData.get('description'),
    category: formData.get('category'),
    subCategory: formData.get('subCategory') || undefined,
    priority: formData.get('priority'),
    department: formData.get('department') || undefined
  };
  
  try {
    showLoading('Creating request...');
    
    const response = await fetch(`${API_BASE_URL}/requests`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(requestData)
    });
    
    const result = await response.json();
    
    hideLoading();
    
    if (response.ok && result.success) {
      showToast('Request created successfully!', 'success');
      event.target.reset();
      loadRequests();
      updateStatistics();
    } else {
      const errorMsg = result.error?.message || 'Failed to create request';
      showToast(errorMsg, 'error');
      showError(errorMsg);
    }
  } catch (error) {
    hideLoading();
    console.error('Error creating request:', error);
    showToast('Network error. Please check your connection.', 'error');
    showError('Network error. Please ensure the backend server is running.');
  }
}

/**
 * Load all requests with filters
 */
async function loadRequests(page = 1) {
  try {
    showLoading('Loading requests...');
    hideError();
    
    // Build query parameters
    const params = new URLSearchParams({
      page: page,
      limit: 20,
      sortBy: 'createdAt',
      sortOrder: 'desc',
      ...currentFilters
    });
    
    const response = await fetch(`${API_BASE_URL}/requests?${params}`);
    const result = await response.json();
    
    hideLoading();
    
    if (response.ok && result.success) {
      displayRequests(result.data.requests);
      displayPagination(result.data.pagination);
      currentPage = page;
    } else {
      showError(result.error?.message || 'Failed to load requests');
    }
  } catch (error) {
    hideLoading();
    console.error('Error loading requests:', error);
    showError('Network error. Please ensure the backend server is running on port 3001.');
  }
}

/**
 * Display requests in table
 */
function displayRequests(requests) {
  const tbody = document.getElementById('requestsTableBody');
  
  if (!requests || requests.length === 0) {
    tbody.innerHTML = '<tr><td colspan="8" class="no-data">No requests found. Try adjusting your filters or create a new request.</td></tr>';
    return;
  }
  
  tbody.innerHTML = requests.map(request => `
    <tr>
      <td><strong>${request.requestId}</strong></td>
      <td>${escapeHtml(request.title)}</td>
      <td>${request.category}</td>
      <td><span class="priority-badge priority-${request.priority.toLowerCase()}">${request.priority}</span></td>
      <td><span class="status-badge status-${request.status.toLowerCase().replace(' ', '-')}">${request.status}</span></td>
      <td>${formatDate(request.createdAt)}</td>
      <td>${formatDate(request.dueDate)}</td>
      <td>
        <button class="btn btn-info btn-sm" onclick="viewRequest('${request.requestId}')">View</button>
        <button class="btn btn-success btn-sm" onclick="openUpdateModal('${request.requestId}', '${request.status}')">Update</button>
      </td>
    </tr>
  `).join('');
}

/**
 * Display pagination controls
 */
function displayPagination(pagination) {
  const paginationDiv = document.getElementById('pagination');
  
  if (pagination.totalPages <= 1) {
    paginationDiv.style.display = 'none';
    return;
  }
  
  paginationDiv.style.display = 'flex';
  paginationDiv.innerHTML = `
    <button onclick="loadRequests(${pagination.page - 1})" ${pagination.page === 1 ? 'disabled' : ''}>
      Previous
    </button>
    <span>Page ${pagination.page} of ${pagination.totalPages} (${pagination.total} total)</span>
    <button onclick="loadRequests(${pagination.page + 1})" ${pagination.page === pagination.totalPages ? 'disabled' : ''}>
      Next
    </button>
  `;
}

/**
 * View request details
 */
async function viewRequest(requestId) {
  try {
    showLoading('Loading request details...');
    
    const response = await fetch(`${API_BASE_URL}/requests/${requestId}`);
    const result = await response.json();
    
    hideLoading();
    
    if (response.ok && result.success) {
      displayRequestDetails(result.data);
      openModal();
    } else {
      showToast(result.error?.message || 'Failed to load request', 'error');
    }
  } catch (error) {
    hideLoading();
    console.error('Error loading request:', error);
    showToast('Network error', 'error');
  }
}

/**
 * Display request details in modal
 */
function displayRequestDetails(request) {
  const modalBody = document.getElementById('modalBody');
  
  modalBody.innerHTML = `
    <div class="detail-row">
      <div class="detail-label">Request ID:</div>
      <div class="detail-value"><strong>${request.requestId}</strong></div>
    </div>
    <div class="detail-row">
      <div class="detail-label">Title:</div>
      <div class="detail-value">${escapeHtml(request.title)}</div>
    </div>
    <div class="detail-row">
      <div class="detail-label">Description:</div>
      <div class="detail-value">${escapeHtml(request.description)}</div>
    </div>
    <div class="detail-row">
      <div class="detail-label">Status:</div>
      <div class="detail-value"><span class="status-badge status-${request.status.toLowerCase().replace(' ', '-')}">${request.status}</span></div>
    </div>
    <div class="detail-row">
      <div class="detail-label">Priority:</div>
      <div class="detail-value"><span class="priority-badge priority-${request.priority.toLowerCase()}">${request.priority}</span></div>
    </div>
    <div class="detail-row">
      <div class="detail-label">Category:</div>
      <div class="detail-value">${request.category}${request.subCategory ? ' / ' + request.subCategory : ''}</div>
    </div>
    <div class="detail-row">
      <div class="detail-label">Department:</div>
      <div class="detail-value">${request.department || 'N/A'}</div>
    </div>
    <div class="detail-row">
      <div class="detail-label">Created By:</div>
      <div class="detail-value">${request.createdByName} (${request.createdByEmail})</div>
    </div>
    <div class="detail-row">
      <div class="detail-label">Created:</div>
      <div class="detail-value">${formatDateTime(request.createdAt)}</div>
    </div>
    <div class="detail-row">
      <div class="detail-label">Due Date:</div>
      <div class="detail-value">${formatDateTime(request.dueDate)}</div>
    </div>
    <div class="detail-row">
      <div class="detail-label">Assigned To:</div>
      <div class="detail-value">${request.assignedToName || 'Not assigned'}</div>
    </div>
    ${request.resolvedAt ? `
      <div class="detail-row">
        <div class="detail-label">Resolved:</div>
        <div class="detail-value">${formatDateTime(request.resolvedAt)}</div>
      </div>
    ` : ''}
    ${request.auditLog && request.auditLog.length > 0 ? `
      <div class="audit-log">
        <h3>Activity Log</h3>
        ${request.auditLog.map(log => `
          <div class="audit-entry">
            <strong>${log.action}</strong> by ${log.userName} on ${formatDateTime(log.timestamp)}
            ${log.details ? `<br><small>${log.details}</small>` : ''}
          </div>
        `).join('')}
      </div>
    ` : ''}
  `;
}

/**
 * Open update status modal
 */
function openUpdateModal(requestId, currentStatus) {
  document.getElementById('updateRequestId').value = requestId;
  document.getElementById('newStatus').value = currentStatus;
  document.getElementById('updateStatusModal').classList.add('show');
}

/**
 * Close update status modal
 */
function closeUpdateModal() {
  document.getElementById('updateStatusModal').classList.remove('show');
  document.getElementById('updateStatusForm').reset();
}

/**
 * Handle status update
 */
async function handleUpdateStatus(event) {
  event.preventDefault();
  
  const requestId = document.getElementById('updateRequestId').value;
  const newStatus = document.getElementById('newStatus').value;
  
  try {
    showLoading('Updating status...');
    
    const response = await fetch(`${API_BASE_URL}/requests/${requestId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ status: newStatus })
    });
    
    const result = await response.json();
    
    hideLoading();
    
    if (response.ok && result.success) {
      showToast('Status updated successfully!', 'success');
      closeUpdateModal();
      loadRequests(currentPage);
      updateStatistics();
    } else {
      showToast(result.error?.message || 'Failed to update status', 'error');
    }
  } catch (error) {
    hideLoading();
    console.error('Error updating status:', error);
    showToast('Network error', 'error');
  }
}

/**
 * Update statistics
 */
async function updateStatistics() {
  try {
    const response = await fetch(`${API_BASE_URL}/requests`);
    const result = await response.json();
    
    if (response.ok && result.success) {
      const requests = result.data.requests;
      
      document.getElementById('totalRequests').textContent = requests.length;
      document.getElementById('openRequests').textContent = 
        requests.filter(r => r.status === 'Submitted').length;
      document.getElementById('inProgressRequests').textContent = 
        requests.filter(r => r.status === 'In-Progress' || r.status === 'Assigned').length;
      document.getElementById('resolvedRequests').textContent = 
        requests.filter(r => r.status === 'Resolved' || r.status === 'Closed').length;
    }
  } catch (error) {
    console.error('Error updating statistics:', error);
  }
}

/**
 * Apply filters
 */
function applyFilters() {
  const status = document.getElementById('filterStatus').value;
  const priority = document.getElementById('filterPriority').value;
  const category = document.getElementById('filterCategory').value;
  
  currentFilters = {};
  if (status) currentFilters.status = status;
  if (priority) currentFilters.priority = priority;
  if (category) currentFilters.category = category;
  
  loadRequests(1);
}

/**
 * Clear filters
 */
function clearFilters() {
  document.getElementById('filterStatus').value = '';
  document.getElementById('filterPriority').value = '';
  document.getElementById('filterCategory').value = '';
  currentFilters = {};
  loadRequests(1);
}

// ===== Modal Functions =====
function openModal() {
  document.getElementById('requestModal').classList.add('show');
}

function closeModal() {
  document.getElementById('requestModal').classList.remove('show');
}

// ===== UI Helper Functions =====

/**
 * Show loading indicator
 */
function showLoading(message = 'Loading...') {
  const loader = document.getElementById('loadingIndicator');
  if (loader) {
    loader.textContent = message;
    loader.style.display = 'block';
  }
}

/**
 * Hide loading indicator
 */
function hideLoading() {
  const loader = document.getElementById('loadingIndicator');
  if (loader) {
    loader.style.display = 'none';
  }
}

/**
 * Show error message
 */
function showError(message) {
  const errorDiv = document.getElementById('errorMessage');
  if (errorDiv) {
    errorDiv.textContent = message;
    errorDiv.style.display = 'block';
  }
}

/**
 * Hide error message
 */
function hideError() {
  const errorDiv = document.getElementById('errorMessage');
  if (errorDiv) {
    errorDiv.style.display = 'none';
  }
}

/**
 * Show toast notification
 */
function showToast(message, type = 'info') {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.className = `toast ${type} show`;
  
  setTimeout(() => {
    toast.className = 'toast';
  }, 3000);
}

/**
 * Format date to readable string
 */
function formatDate(dateString) {
  if (!dateString) return 'N/A';
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', { 
    year: 'numeric', 
    month: 'short', 
    day: 'numeric' 
  });
}

/**
 * Format date and time to readable string
 */
function formatDateTime(dateString) {
  if (!dateString) return 'N/A';
  const date = new Date(dateString);
  return date.toLocaleString('en-US', { 
    year: 'numeric', 
    month: 'short', 
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

/**
 * Escape HTML to prevent XSS
 */
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// ===== Export functions for inline event handlers =====
window.loadRequests = loadRequests;
window.viewRequest = viewRequest;
window.openUpdateModal = openUpdateModal;
window.closeUpdateModal = closeUpdateModal;
window.openModal = openModal;
window.closeModal = closeModal;
window.applyFilters = applyFilters;
window.clearFilters = clearFilters;
