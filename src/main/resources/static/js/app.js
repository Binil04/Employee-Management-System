/**
 * EMS Portal Client Logic
 * Handles View Toggling, REST API integrations, Form Validation, and Toast Notifications.
 */

// API Base Endpoints
const API_BASE = '/api/employees';

// Application State Variables
let currentState = {
    currentView: 'dashboard',
    employees: [],
    page: 0,
    size: 10,
    sortBy: 'id',
    sortDir: 'desc',
    totalPages: 0,
    totalElements: 0,
    searchQuery: '',
    filterDept: '',
    filterStatus: '',
    deleteTargetId: null
};

// Bootstrap Modal and Toast Instances
let detailsModal;
let deleteModal;
let toastElement;
let toastInstance;

// Initialize when DOM content is fully loaded
document.addEventListener('DOMContentLoaded', () => {
    // Initialize modals
    detailsModal = new bootstrap.Modal(document.getElementById('detailsModal'));
    deleteModal = new bootstrap.Modal(document.getElementById('deleteConfirmModal'));
    toastElement = document.getElementById('live-toast');
    toastInstance = bootstrap.Toast.getOrCreateInstance(toastElement);

    // Set Current Date in Top Header
    const dateOptions = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    document.getElementById('header-date').innerText = new Date().toLocaleDateString(undefined, dateOptions);

    // Load URL Hash route if exists
    handleRouting();

    // Default Load Data
    refreshCurrentView();

    // Listen to hash changes for back-navigation support
    window.addEventListener('hashchange', handleRouting);
});

/**
 * Basic routing handler using URL hashes
 */
function handleRouting() {
    const hash = window.location.hash.substring(1);
    if (hash === 'employees') {
        switchView('employees', false);
    } else if (hash === 'add-employee') {
        switchView('form-view', false);
        prepareAddForm();
    } else {
        switchView('dashboard', false);
    }
}

/**
 * Toggles visibility of page sections to simulate Single Page Application behavior
 */
function switchView(viewName, updateHash = true) {
    currentState.currentView = viewName;
    
    // Update active state in Sidebar Navigation
    document.querySelectorAll('.sidebar-nav .nav-item').forEach(item => {
        item.classList.remove('active');
    });
    
    // Hide all view sections
    document.querySelectorAll('.page-view').forEach(view => {
        view.classList.remove('active');
    });

    // Update current visible view and header title
    const activeView = document.getElementById(`view-${viewName}`);
    if (activeView) activeView.classList.add('active');

    const titleElement = document.getElementById('current-view-title');
    
    if (viewName === 'dashboard') {
        if (titleElement) titleElement.innerText = 'Dashboard';
        const navItem = document.getElementById('nav-dashboard');
        if (navItem) navItem.classList.add('active');
        if (updateHash) window.location.hash = 'dashboard';
    } else if (viewName === 'employees') {
        if (titleElement) titleElement.innerText = 'Employee Directory';
        const navItem = document.getElementById('nav-employees');
        if (navItem) navItem.classList.add('active');
        if (updateHash) window.location.hash = 'employees';
    } else if (viewName === 'form-view') {
        const id = document.getElementById('form-employee-id').value;
        if (titleElement) titleElement.innerText = id ? 'Edit Employee Profile' : 'Add New Employee';
        const navItem = document.getElementById('nav-add-employee');
        if (!id && navItem) navItem.classList.add('active');
        if (updateHash && !id) window.location.hash = 'add-employee';
    }

    refreshCurrentView();
}

/**
 * Triggers fetch operations based on the active view panel
 */
function refreshCurrentView() {
    if (currentState.currentView === 'dashboard') {
        fetchDashboardStats();
    } else if (currentState.currentView === 'employees') {
        fetchEmployees();
    }
}

/**
 * ==========================================================================
 * TOAST NOTIFICATION UTILITY
 * ==========================================================================
 */
function showToast(message, type = 'success') {
    const toastBody = document.getElementById('live-toast');
    const toastIcon = document.getElementById('toast-icon');
    const toastMessage = document.getElementById('toast-message');

    toastMessage.innerText = message;

    // Reset styles
    toastBody.classList.remove('bg-success', 'bg-danger', 'bg-warning');

    if (type === 'success') {
        toastBody.classList.add('bg-success');
        toastIcon.className = 'bi bi-check-circle-fill me-2';
    } else if (type === 'error') {
        toastBody.classList.add('bg-danger');
        toastIcon.className = 'bi bi-exclamation-triangle-fill me-2';
    } else {
        toastBody.classList.add('bg-warning');
        toastIcon.className = 'bi bi-info-circle-fill me-2';
    }

    toastInstance.show();
}

/**
 * ==========================================================================
 * DASHBOARD VIEW HANDLERS
 * ==========================================================================
 */
async function fetchDashboardStats() {
    try {
        const response = await fetch(`${API_BASE}/dashboard`);
        const json = await response.json();

        if (json.success) {
            const stats = json.data;
            document.getElementById('stats-total').innerText = stats.totalEmployees;
            document.getElementById('stats-active').innerText = stats.activeEmployees;
            document.getElementById('stats-inactive').innerText = stats.inactiveEmployees;

            renderDepartmentSummary(stats.departmentSummary);
        } else {
            showToast('Failed to load dashboard metrics', 'error');
        }
    } catch (err) {
        console.error('Error fetching dashboard stats:', err);
        showToast('Network error loading dashboard statistics', 'error');
    }
}

function renderDepartmentSummary(summary) {
    const container = document.getElementById('department-list-container');
    container.innerHTML = '';
    
    const departments = Object.keys(summary);
    document.getElementById('dept-summary-badge').innerText = `${departments.length} Departments`;
    
    if (departments.length === 0) {
        container.innerHTML = `
            <div class="col-12 text-center text-muted py-4">
                <i class="bi bi-folder-x fs-1"></i>
                <p class="mt-2">No employee data found. Please add employees to seed metrics.</p>
            </div>
        `;
        return;
    }

    // Calculate total count to generate percentages
    let grandTotal = Object.values(summary).reduce((sum, val) => sum + val, 0);

    departments.forEach(dept => {
        const count = summary[dept];
        const percent = grandTotal > 0 ? Math.round((count / grandTotal) * 100) : 0;

        const cardHtml = `
            <div class="col-12 col-md-6 col-xl-4">
                <div class="dept-card">
                    <div class="d-flex justify-content-between align-items-center mb-2">
                        <span class="fw-semibold text-white">${escapeHtml(dept)}</span>
                        <span class="badge bg-indigo-subtle text-indigo">${count} ${count === 1 ? 'employee' : 'employees'}</span>
                    </div>
                    <div class="progress mb-1" style="height: 6px; background-color: rgba(255, 255, 255, 0.05);">
                        <div class="progress-bar progress-bar-indigo" role="progressbar" style="width: ${percent}%" aria-valuenow="${percent}" aria-valuemin="0" aria-valuemax="100"></div>
                    </div>
                    <div class="text-end text-muted small" style="font-size: 0.75rem;">${percent}% of workforce</div>
                </div>
            </div>
        `;
        container.innerHTML += cardHtml;
    });
}

/**
 * ==========================================================================
 * EMPLOYEE DIRECTORY TABLE HANDLERS
 * ==========================================================================
 */
async function fetchEmployees() {
    const tableBody = document.getElementById('employee-table-body');
    tableBody.innerHTML = `
        <tr>
            <td colspan="8" class="text-center py-5 text-muted">
                <div class="spinner-border text-indigo mb-2" role="status"></div>
                <div>Fetching records...</div>
            </td>
        </tr>
    `;

    const params = new URLSearchParams({
        page: currentState.page,
        size: currentState.size,
        sortBy: currentState.sortBy,
        sortDir: currentState.sortDir
    });

    if (currentState.searchQuery) params.append('search', currentState.searchQuery);
    if (currentState.filterDept) params.append('department', currentState.filterDept);
    if (currentState.filterStatus) params.append('status', currentState.filterStatus);

    try {
        const response = await fetch(`${API_BASE}?${params.toString()}`);
        const json = await response.json();

        if (json.success) {
            currentState.employees = json.data.content;
            currentState.totalPages = json.data.totalPages;
            currentState.totalElements = json.data.totalElements;

            renderEmployeeTable();
            renderPagination();
            updateSortingIndicators();
        } else {
            showToast('Failed to fetch employee list', 'error');
        }
    } catch (err) {
        console.error('Error fetching employees:', err);
        showToast('Network error loading employee records', 'error');
    }
}

function renderEmployeeTable() {
    const tableBody = document.getElementById('employee-table-body');
    tableBody.innerHTML = '';

    if (currentState.employees.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="8" class="text-center py-5 text-muted">
                    <i class="bi bi-search fs-2"></i>
                    <p class="mt-2">No matching employees found.</p>
                </td>
            </tr>
        `;
        return;
    }

    currentState.employees.forEach(emp => {
        const statusClass = emp.status === 'Active' ? 'status-active' : 'status-inactive';
        const formattedSalary = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(emp.salary);
        
        const row = `
            <tr>
                <td><code class="text-indigo fw-bold">${escapeHtml(emp.employeeCode)}</code></td>
                <td class="td-primary">${escapeHtml(emp.firstName)} ${escapeHtml(emp.lastName)}</td>
                <td><a href="mailto:${escapeHtml(emp.email)}" class="td-email-link">${escapeHtml(emp.email)}</a></td>
                <td><span class="badge bg-secondary-subtle border border-secondary text-secondary-emphasis rounded-1">${escapeHtml(emp.department)}</span></td>
                <td class="td-secondary">${escapeHtml(emp.designation)}</td>
                <td class="td-salary text-end">${formattedSalary}</td>
                <td class="text-center">
                    <span class="status-badge ${statusClass}">
                        <i class="bi ${emp.status === 'Active' ? 'bi-dot' : 'bi-dash-circle-fill'}"></i>${emp.status}
                    </span>
                </td>
                <td class="text-center">
                    <div class="d-flex justify-content-center gap-2">
                        <button class="btn btn-sm btn-outline-info btn-icon" onclick="viewDetails(${emp.id})" title="View Profile">
                            <i class="bi bi-eye"></i>
                        </button>
                        <button class="btn btn-sm btn-outline-warning btn-icon" onclick="prepareEditForm(${emp.id})" title="Edit Profile">
                            <i class="bi bi-pencil"></i>
                        </button>
                        <button class="btn btn-sm btn-outline-danger btn-icon" onclick="showDeleteConfirm(${emp.id}, '${escapeHtml(emp.firstName)} ${escapeHtml(emp.lastName)}')" title="Delete Employee">
                            <i class="bi bi-trash"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `;
        tableBody.innerHTML += row;
    });

    // Update Showing range labels
    const start = currentState.totalElements === 0 ? 0 : (currentState.page * currentState.size) + 1;
    const end = Math.min((currentState.page + 1) * currentState.size, currentState.totalElements);
    document.getElementById('table-entries-info').innerText = `Showing ${start} to ${end} of ${currentState.totalElements} entries`;
}

function renderPagination() {
    const container = document.getElementById('table-pagination');
    container.innerHTML = '';

    if (currentState.totalPages <= 1) return;

    // Previous Button
    const prevDisabled = currentState.page === 0 ? 'disabled' : '';
    container.innerHTML += `
        <li class="page-item ${prevDisabled}">
            <a class="page-link" href="#" onclick="changePage(event, ${currentState.page - 1})" aria-label="Previous">
                <span aria-hidden="true">&laquo;</span>
            </a>
        </li>
    `;

    // Page Numbers
    for (let i = 0; i < currentState.totalPages; i++) {
        const activeClass = currentState.page === i ? 'active' : '';
        container.innerHTML += `
            <li class="page-item ${activeClass}">
                <a class="page-link" href="#" onclick="changePage(event, ${i})">${i + 1}</a>
            </li>
        `;
    }

    // Next Button
    const nextDisabled = currentState.page === currentState.totalPages - 1 ? 'disabled' : '';
    container.innerHTML += `
        <li class="page-item ${nextDisabled}">
            <a class="page-link" href="#" onclick="changePage(event, ${currentState.page + 1})" aria-label="Next">
                <span aria-hidden="true">&raquo;</span>
            </a>
        </li>
    `;
}

function changePage(event, newPage) {
    if (event) event.preventDefault();
    if (newPage < 0 || newPage >= currentState.totalPages) return;
    currentState.page = newPage;
    fetchEmployees();
}

function changePageSize(size) {
    currentState.size = parseInt(size);
    currentState.page = 0;
    fetchEmployees();
}

function triggerSearch() {
    currentState.searchQuery = document.getElementById('filter-search').value;
    currentState.filterDept = document.getElementById('filter-department').value;
    currentState.filterStatus = document.getElementById('filter-status').value;
    currentState.page = 0;
    fetchEmployees();
}

function resetFilters() {
    document.getElementById('filter-search').value = '';
    document.getElementById('filter-department').value = '';
    document.getElementById('filter-status').value = '';
    currentState.searchQuery = '';
    currentState.filterDept = '';
    currentState.filterStatus = '';
    currentState.page = 0;
    fetchEmployees();
}

function toggleSort(field) {
    if (currentState.sortBy === field) {
        currentState.sortDir = currentState.sortDir === 'asc' ? 'desc' : 'asc';
    } else {
        currentState.sortBy = field;
        currentState.sortDir = 'asc';
    }
    fetchEmployees();
}

function updateSortingIndicators() {
    // Reset all headers
    const sortableHeaders = ['employeeCode', 'firstName', 'email', 'department', 'designation', 'salary', 'status'];
    sortableHeaders.forEach(head => {
        const icon = document.getElementById(`sort-icon-${head}`);
        if (icon) {
            icon.className = 'bi bi-arrow-down-up text-muted ms-1';
        }
    });

    // Set current active sort indicator
    const activeIcon = document.getElementById(`sort-icon-${currentState.sortBy}`);
    if (activeIcon) {
        activeIcon.className = currentState.sortDir === 'asc' ? 
            'bi bi-arrow-up text-indigo ms-1' : 'bi bi-arrow-down text-indigo ms-1';
    }
}

/**
 * ==========================================================================
 * ADD & EDIT FORM FUNCTIONALITY
 * ==========================================================================
 */
function prepareAddForm() {
    // Reset form fields
    document.getElementById('employee-form').reset();
    document.getElementById('form-employee-id').value = '';
    
    // Enable employee code field (as it is editable during creation)
    document.getElementById('form-employee-code').removeAttribute('disabled');
    
    // Reset UI state
    document.getElementById('form-view-header-title').innerText = 'Add New Employee';
    document.getElementById('form-submit-btn').innerText = 'Save Employee';
    clearFormErrors();
}

async function prepareEditForm(id) {
    prepareAddForm(); // Clear and reset defaults first
    
    try {
        const response = await fetch(`${API_BASE}/${id}`);
        const json = await response.json();

        if (json.success) {
            const emp = json.data;
            
            // Populate fields
            document.getElementById('form-employee-id').value = emp.id;
            document.getElementById('form-employee-code').value = emp.employeeCode;
            document.getElementById('form-employee-code').setAttribute('disabled', 'true'); // Unique key should lock on update
            document.getElementById('form-first-name').value = emp.firstName;
            document.getElementById('form-last-name').value = emp.lastName;
            document.getElementById('form-email').value = emp.email;
            document.getElementById('form-phone-number').value = emp.phoneNumber || '';
            document.getElementById('form-department').value = emp.department;
            document.getElementById('form-designation').value = emp.designation;
            document.getElementById('form-salary').value = emp.salary;
            
            if (emp.status === 'Active') {
                document.getElementById('status-active').checked = true;
            } else {
                document.getElementById('status-inactive').checked = true;
            }
            
            // Format date for HTML5 Date Input: YYYY-MM-DD
            if (emp.joiningDate) {
                // Ensure date is split to ISO format
                document.getElementById('form-joining-date').value = emp.joiningDate;
            }

            switchView('form-view');
        } else {
            showToast('Could not fetch profile details for editing', 'error');
        }
    } catch (err) {
        console.error('Error fetching employee details:', err);
        showToast('Network error loading profile record', 'error');
    }
}

/**
 * Validates fields on client side before API submission
 */
function validateClientSide() {
    const form = document.getElementById('employee-form');
    let isValid = true;

    // Check Bootstrap standard HTML validation
    if (!form.checkValidity()) {
        isValid = false;
    }

    // 1. Employee Code validation Regex (3-20 alphanumerics, dashes allowed)
    const codeInput = document.getElementById('form-employee-code');
    const codeRegex = /^[a-zA-Z0-9-]{3,20}$/;
    if (!codeRegex.test(codeInput.value.trim())) {
        codeInput.classList.add('is-invalid');
        document.getElementById('val-employee-code').innerText = "Must be alphanumeric, between 3 to 20 characters (dashes allowed)";
        isValid = false;
    } else {
        codeInput.classList.remove('is-invalid');
    }

    // 2. Joining Date validation (cannot be in the future)
    const dateInput = document.getElementById('form-joining-date');
    const selectedDate = new Date(dateInput.value);
    const today = new Date();
    today.setHours(23, 59, 59, 999); // Allow today's timestamps

    if (!dateInput.value || selectedDate > today) {
        dateInput.classList.add('is-invalid');
        isValid = false;
    } else {
        dateInput.classList.remove('is-invalid');
    }

    // 3. Email validation Regex
    const emailInput = document.getElementById('form-email');
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(emailInput.value.trim())) {
        emailInput.classList.add('is-invalid');
        isValid = false;
    } else {
        emailInput.classList.remove('is-invalid');
    }

    // 4. Phone validation Regex (Optional field, but must validate format if provided)
    const phoneInput = document.getElementById('form-phone-number');
    if (phoneInput.value.trim().length > 0) {
        const phoneRegex = /^\+?[0-9\s-]{10,15}$/;
        if (!phoneRegex.test(phoneInput.value.trim())) {
            phoneInput.classList.add('is-invalid');
            isValid = false;
        } else {
            phoneInput.classList.remove('is-invalid');
        }
    } else {
        phoneInput.classList.remove('is-invalid');
    }

    // 5. Salary validation
    const salaryInput = document.getElementById('form-salary');
    if (!salaryInput.value || parseFloat(salaryInput.value) < 0) {
        salaryInput.classList.add('is-invalid');
        isValid = false;
    } else {
        salaryInput.classList.remove('is-invalid');
    }

    // Apply Bootstrap styled invalid fields classes
    form.classList.add('was-validated');

    return isValid;
}

function clearFormErrors() {
    const form = document.getElementById('employee-form');
    form.classList.remove('was-validated');
    
    // Remove individual error classes
    document.querySelectorAll('#employee-form .form-control, #employee-form .form-select').forEach(el => {
        el.classList.remove('is-invalid');
    });

    document.getElementById('form-server-errors').classList.add('d-none');
    document.getElementById('form-errors-list').innerHTML = '';
}

async function submitForm(event) {
    event.preventDefault();
    clearFormErrors();

    // Perform client validation checks
    if (!validateClientSide()) {
        showToast('Please check the form inputs and correct any errors.', 'error');
        return;
    }

    // Extract values
    const id = document.getElementById('form-employee-id').value;
    const employeeCode = document.getElementById('form-employee-code').value.trim();
    const firstName = document.getElementById('form-first-name').value.trim();
    const lastName = document.getElementById('form-last-name').value.trim();
    const email = document.getElementById('form-email').value.trim();
    const phoneNumber = document.getElementById('form-phone-number').value.trim();
    const department = document.getElementById('form-department').value;
    const designation = document.getElementById('form-designation').value.trim();
    const salary = parseFloat(document.getElementById('form-salary').value);
    
    let status = 'Active';
    if (document.getElementById('status-inactive').checked) {
        status = 'Inactive';
    }
    
    const joiningDate = document.getElementById('form-joining-date').value;

    const payload = {
        employeeCode,
        firstName,
        lastName,
        email,
        phoneNumber: phoneNumber || null,
        department,
        designation,
        salary,
        joiningDate,
        status
    };

    // Determine request type
    const method = id ? 'PUT' : 'POST';
    const endpoint = id ? `${API_BASE}/${id}` : API_BASE;

    try {
        const response = await fetch(endpoint, {
            method: method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        const json = await response.json();

        if (response.ok && json.success) {
            showToast(id ? 'Employee profile updated successfully!' : 'Employee added to directory successfully!', 'success');
            // Navigate back to table view
            switchView('employees');
        } else {
            // Handle server-side errors (Unique constraint violations, API Validation, etc.)
            document.getElementById('form-server-errors').classList.remove('d-none');
            const errorsList = document.getElementById('form-errors-list');
            
            if (json.errors && typeof json.errors === 'object') {
                for (const [field, msg] of Object.entries(json.errors)) {
                    errorsList.innerHTML += `<li><strong>${escapeHtml(field)}:</strong> ${escapeHtml(msg)}</li>`;
                }
            } else if (json.message) {
                errorsList.innerHTML += `<li>${escapeHtml(json.message)}</li>`;
            } else {
                errorsList.innerHTML += `<li>Unknown server error occurred</li>`;
            }
            showToast('Unable to save record. Check server errors.', 'error');
        }
    } catch (err) {
        console.error('Error saving employee:', err);
        showToast('Network error saving employee record', 'error');
    }
}

/**
 * ==========================================================================
 * PROFILE VIEW DETAILS MODAL HANDLERS
 * ==========================================================================
 */
async function viewDetails(id) {
    try {
        const response = await fetch(`${API_BASE}/${id}`);
        const json = await response.json();

        if (json.success) {
            const emp = json.data;
            const statusClass = emp.status === 'Active' ? 'status-active' : 'status-inactive';
            const formattedSalary = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(emp.salary);
            const phoneVal = emp.phoneNumber ? emp.phoneNumber : '<em>Not provided</em>';
            
            // Format dates
            let formattedDate = emp.joiningDate;
            try {
                formattedDate = new Date(emp.joiningDate).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });
            } catch(e){}

            const modalBody = document.getElementById('details-modal-body');
            modalBody.innerHTML = `
                <div class="text-center mb-4">
                    <div class="avatar mx-auto mb-2 bg-indigo-subtle text-indigo" style="width: 64px; height: 64px; font-size: 1.75rem;">
                        ${emp.firstName.charAt(0)}${emp.lastName.charAt(0)}
                    </div>
                    <h4 class="text-white fw-bold mb-0">${escapeHtml(emp.firstName)} ${escapeHtml(emp.lastName)}</h4>
                    <span class="text-muted small">${escapeHtml(emp.designation)}</span>
                </div>
                
                <div class="bg-dark-profile mb-3">
                    <div class="row g-2">
                        <div class="col-5 text-muted">Employee Code:</div>
                        <div class="col-7 text-white fw-medium"><code>${escapeHtml(emp.employeeCode)}</code></div>
                        
                        <div class="col-5 text-muted">Status:</div>
                        <div class="col-7">
                            <span class="status-badge ${statusClass}">
                                <i class="bi ${emp.status === 'Active' ? 'bi-dot' : 'bi-dash-circle-fill'}"></i>${emp.status}
                            </span>
                        </div>
                    </div>
                </div>

                <div class="bg-dark-profile">
                    <div class="row g-3">
                        <div class="col-12">
                            <div class="small text-muted mb-1">Email Address</div>
                            <div class="text-white"><a href="mailto:${escapeHtml(emp.email)}" class="text-white text-decoration-none"><i class="bi bi-envelope me-2 text-indigo"></i>${escapeHtml(emp.email)}</a></div>
                        </div>
                        <div class="col-12">
                            <div class="small text-muted mb-1">Phone Number</div>
                            <div class="text-white"><i class="bi bi-telephone me-2 text-indigo"></i>${phoneVal}</div>
                        </div>
                        <div class="col-6">
                            <div class="small text-muted mb-1">Department</div>
                            <div class="text-white fw-medium"><i class="bi bi-building me-2 text-indigo"></i>${escapeHtml(emp.department)}</div>
                        </div>
                        <div class="col-6">
                            <div class="small text-muted mb-1">Salary (Annual)</div>
                            <div class="text-white fw-medium"><i class="bi bi-currency-dollar me-1 text-indigo"></i>${formattedSalary}</div>
                        </div>
                        <div class="col-12 border-top border-dark-border pt-2">
                            <div class="small text-muted mb-1">Joining Date</div>
                            <div class="text-white"><i class="bi bi-calendar-check me-2 text-indigo"></i>${formattedDate}</div>
                        </div>
                    </div>
                </div>
            `;

            // Configure Edit button on modal footer
            document.getElementById('details-edit-btn').onclick = () => {
                detailsModal.hide();
                prepareEditForm(emp.id);
            };

            detailsModal.show();
        } else {
            showToast('Could not load profile details', 'error');
        }
    } catch (err) {
        console.error('Error fetching employee details:', err);
        showToast('Network error fetching profile card', 'error');
    }
}

/**
 * ==========================================================================
 * DELETE EMPLOYEE FUNCTIONALITY
 * ==========================================================================
 */
function showDeleteConfirm(id, name) {
    currentState.deleteTargetId = id;
    document.getElementById('delete-emp-name').innerText = name;
    
    // Bind click event to confirm button
    document.getElementById('confirm-delete-btn').onclick = executeDelete;
    
    deleteModal.show();
}

async function executeDelete() {
    const id = currentState.deleteTargetId;
    if (!id) return;

    try {
        const response = await fetch(`${API_BASE}/${id}`, {
            method: 'DELETE'
        });
        const json = await response.json();

        deleteModal.hide();

        if (response.ok && json.success) {
            showToast('Employee deleted successfully', 'success');
            // Refresh table
            fetchEmployees();
        } else {
            showToast(json.message || 'Failed to delete employee', 'error');
        }
    } catch (err) {
        console.error('Error deleting employee:', err);
        showToast('Network error deleting employee', 'error');
    } finally {
        currentState.deleteTargetId = null;
    }
}

/**
 * ==========================================================================
 * DATA PROTECTION UTILITIES
 * ==========================================================================
 */
function escapeHtml(str) {
    if (!str) return '';
    return str
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}
