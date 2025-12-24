/**
 * OmniMath Main Controller
 */

// State
const state = {
    currentModule: 'calculator',
    theme: 'dark'
};

// DOM Elements
const navLinks = document.querySelectorAll('.nav-links li');
const moduleViews = document.querySelectorAll('.module-view');
const currentModuleTitle = document.getElementById('current-module-title');

// Module Titles Map
const moduleTitles = {
    'calculator': 'Scientific Calculator',
    'algebra': 'Algebra Solver',
    'geometry': 'Geometry & Shapes',
    'calculus': 'Calculus Operations',
    'statistics': 'Statistics & Data',
    'matrix': 'Matrix Operations',
    'converter': 'Unit Converter',
    'finance': 'Finance Tools',
    'graphing': 'Graphing Plotter',
    'community': 'Community Feedback',
    'dashboard': 'Developer Panel'
};
// PWA Install Prompt
let deferredPrompt;

window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;

    const installBtn = document.getElementById('install-btn');
    if (installBtn) {
        installBtn.style.display = 'block';
    }
});

window.addEventListener('appinstalled', () => {
    console.log('PWA was installed');
    deferredPrompt = null;
    const installBtn = document.getElementById('install-btn');
    if (installBtn) {
        installBtn.style.display = 'none';
    }
});

// Initialize
function init() {
    setupNavigation();
    setupTheme();
    setupInstallButton();
    loadModule('calculator'); // Load default module
}

// Theme Logic
function setupTheme() {
    const savedTheme = localStorage.getItem('omnimath-theme') || 'dark';
    setTheme(savedTheme);

    const themeBtn = document.getElementById('theme-btn');
    themeBtn.addEventListener('click', () => {
        const newTheme = state.theme === 'dark' ? 'light' : 'dark';
        setTheme(newTheme);
    });
}

function setTheme(theme) {
    state.theme = theme;
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('omnimath-theme', theme);

    const themeBtn = document.getElementById('theme-btn');
    // Show sun when dark (click to go light), show moon when light (click to go dark)
    themeBtn.textContent = theme === 'dark' ? '☀️' : '🌙';
}

function setupNavigation() {
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            const moduleId = link.dataset.module;
            switchModule(moduleId);
        });
    });
}

function switchModule(moduleId) {
    // Update State
    state.currentModule = moduleId;

    // Update Nav
    navLinks.forEach(link => {
        link.classList.toggle('active', link.dataset.module === moduleId);
    });

    // Update UI - Title
    currentModuleTitle.textContent = moduleTitles[moduleId];

    // Handle Community section specially
    if (moduleId === 'community') {
        // Update UI - Views - hide all regular views
        moduleViews.forEach(view => {
            view.classList.remove('active');
        });
        
        // Load community content
        loadCommunityContent();
    } else if (moduleId === 'dashboard') {
        // Update UI - Views - hide all regular views
        moduleViews.forEach(view => {
            view.classList.remove('active');
        });
        
        // Make sure the dashboard view is active
        const dashboardView = document.getElementById('dashboard-view');
        if (dashboardView) {
            dashboardView.classList.add('active');
        }
        
        // Load dashboard content
        loadDashboardContent();
    } else {
        // Update UI - Views for regular modules
        moduleViews.forEach(view => {
            view.classList.toggle('active', view.id === `${moduleId}-view`);
        });

        // Load Module Logic
        loadModule(moduleId);
    }
}
async function loadModule(moduleId) {
    // Dynamic import could be used here if we were using a bundler,
    // but for this setup we'll rely on the modules being available or loaded on demand.
    // For now, we will implement the module initialization logic in their respective files
    // and call an init function if it exists.

    const modulePath = `./modules/${moduleId}.js`;

    try {
        // Check if we've already loaded this module's script
        if (!document.querySelector(`script[src="${modulePath}"]`)) {
            const script = document.createElement('script');
            script.type = 'module';
            script.src = modulePath;

            script.onload = () => {
                console.log(`✓ Loaded module: ${moduleId}`);
            };

            script.onerror = (error) => {
                console.error(`✗ Failed to load module script: ${moduleId}`, error);
                console.error(`  Path attempted: ${modulePath}`);
                console.error(`  Full URL: ${new URL(modulePath, window.location.href).href}`);
            };

            document.body.appendChild(script);
        } else {
            console.log(`Module ${moduleId} already loaded`);
        }
    } catch (error) {
        console.error(`Failed to load module: ${moduleId}`, error);
    }
}

// Load community content with reports
async function loadCommunityContent() {
    try {
        // Get the content area
        const contentArea = document.getElementById('content-area');
        
        // Create community view if it doesn't exist
        let communityView = document.getElementById('community-view');
        if (!communityView) {
            communityView = document.createElement('div');
            communityView.id = 'community-view';
            communityView.className = 'module-view';
            contentArea.appendChild(communityView);
        }
        
        // Show loading state
        communityView.innerHTML = `
            <div class="community-wrapper glass-panel">
                <div class="community-header">
                    <h3>🌍 Community Feedback & Reports</h3>
                    <div class="community-actions">
                        <button id="refresh-reports" class="btn-secondary">🔄 Refresh</button>
                        <button id="submit-report" class="btn-primary">📝 Submit Report</button>
                    </div>
                </div>
                
                <div class="community-body">
                    <div class="community-sidebar">
                        <div class="sidebar-section">
                            <h4>📊 Statistics</h4>
                            <div class="sidebar-stats">
                                <div class="stat-item">
                                    <span class="stat-label">Total Reports</span>
                                    <span class="stat-value" id="total-reports-count">0</span>
                                </div>
                                <div class="stat-item">
                                    <span class="stat-label">Pending</span>
                                    <span class="stat-value" id="pending-reports-count">0</span>
                                </div>
                                <div class="stat-item">
                                    <span class="stat-label">Resolved</span>
                                    <span class="stat-value" id="resolved-reports-count">0</span>
                                </div>
                                <div class="stat-item">
                                    <span class="stat-label">Bugs</span>
                                    <span class="stat-value" id="bugs-count">0</span>
                                </div>
                            </div>
                        </div>
                        
                        <div class="sidebar-section">
                            <h4>🏷️ Filter by Category</h4>
                            <div class="filter-options" id="category-filters">
                                <label class="filter-option">
                                    <input type="checkbox" value="all" checked> All
                                </label>
                                <label class="filter-option">
                                    <input type="checkbox" value="bug"> Bugs
                                </label>
                                <label class="filter-option">
                                    <input type="checkbox" value="calculation"> Calculation
                                </label>
                                <label class="filter-option">
                                    <input type="checkbox" value="ui"> UI Issues
                                </label>
                                <label class="filter-option">
                                    <input type="checkbox" value="feature"> Features
                                </label>
                                <label class="filter-option">
                                    <input type="checkbox" value="feedback"> Feedback
                                </label>
                                <label class="filter-option">
                                    <input type="checkbox" value="other"> Other
                                </label>
                            </div>
                        </div>
                        
                        <div class="sidebar-section">
                            <h4>🔥 Filter by Priority</h4>
                            <div class="filter-options" id="priority-filters">
                                <label class="filter-option">
                                    <input type="checkbox" value="all" checked> All
                                </label>
                                <label class="filter-option">
                                    <input type="checkbox" value="low"> Low
                                </label>
                                <label class="filter-option">
                                    <input type="checkbox" value="medium"> Medium
                                </label>
                                <label class="filter-option">
                                    <input type="checkbox" value="high"> High
                                </label>
                                <label class="filter-option">
                                    <input type="checkbox" value="critical"> Critical
                                </label>
                            </div>
                        </div>
                        
                        <div class="sidebar-section">
                            <h4>✅ Filter by Status</h4>
                            <div class="filter-options" id="status-filters">
                                <label class="filter-option">
                                    <input type="checkbox" value="all" checked> All
                                </label>
                                <label class="filter-option">
                                    <input type="checkbox" value="pending"> Pending
                                </label>
                                <label class="filter-option">
                                    <input type="checkbox" value="in-progress"> In Progress
                                </label>
                                <label class="filter-option">
                                    <input type="checkbox" value="resolved"> Resolved
                                </label>
                                <label class="filter-option">
                                    <input type="checkbox" value="closed"> Closed
                                </label>
                            </div>
                        </div>
                        
                        <div class="sidebar-section">
                            <h4>🧩 Filter by Module</h4>
                            <div class="filter-options" id="module-filters">
                                <label class="filter-option">
                                    <input type="checkbox" value="all" checked> All
                                </label>
                                <label class="filter-option">
                                    <input type="checkbox" value="calculator"> Calculator
                                </label>
                                <label class="filter-option">
                                    <input type="checkbox" value="algebra"> Algebra
                                </label>
                                <label class="filter-option">
                                    <input type="checkbox" value="geometry"> Geometry
                                </label>
                                <label class="filter-option">
                                    <input type="checkbox" value="calculus"> Calculus
                                </label>
                                <label class="filter-option">
                                    <input type="checkbox" value="statistics"> Statistics
                                </label>
                                <label class="filter-option">
                                    <input type="checkbox" value="matrix"> Matrix
                                </label>
                                <label class="filter-option">
                                    <input type="checkbox" value="converter"> Converter
                                </label>
                                <label class="filter-option">
                                    <input type="checkbox" value="finance"> Finance
                                </label>
                                <label class="filter-option">
                                    <input type="checkbox" value="graphing"> Graphing
                                </label>
                                <label class="filter-option">
                                    <input type="checkbox" value="other"> Other
                                </label>
                            </div>
                        </div>
                    </div>
                    
                    <div class="community-main-content">
                        <div class="loading-state">
                            <div class="loading-spinner"></div>
                            <p>Loading reports...</p>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        // Make it active
        moduleViews.forEach(view => view.classList.remove('active'));
        communityView.classList.add('active');
        
        // Fetch and display reports
        await fetchAndDisplayReports();
        
        // Add event listeners
        document.getElementById('refresh-reports').addEventListener('click', fetchAndDisplayReports);
        document.getElementById('submit-report').addEventListener('click', () => {
            if (window.BugReport) {
                window.BugReport.open();
            }
        });
        
        // Initialize filter event listeners
        setTimeout(setupFilterEventListeners, 100); // Small delay to ensure DOM is ready
        
    } catch (error) {
        console.error('Failed to load community content:', error);
        const communityView = document.getElementById('community-view');
        if (communityView) {
            communityView.innerHTML = `
                <div class="community-wrapper glass-panel">
                    <div class="community-header">
                        <h3>🌍 Community Feedback & Reports</h3>
                        <div class="community-actions">
                            <button id="refresh-reports" class="btn-secondary">🔄 Refresh</button>
                            <button id="submit-report" class="btn-primary">📝 Submit Report</button>
                        </div>
                    </div>
                    
                    <div class="community-body">
                        <div class="community-sidebar">
                            <div class="sidebar-section">
                                <h4>📊 Statistics</h4>
                                <div class="sidebar-stats">
                                    <div class="stat-item">
                                        <span class="stat-label">Total Reports</span>
                                        <span class="stat-value" id="total-reports-count">0</span>
                                    </div>
                                    <div class="stat-item">
                                        <span class="stat-label">Pending</span>
                                        <span class="stat-value" id="pending-reports-count">0</span>
                                    </div>
                                    <div class="stat-item">
                                        <span class="stat-label">Resolved</span>
                                        <span class="stat-value" id="resolved-reports-count">0</span>
                                    </div>
                                    <div class="stat-item">
                                        <span class="stat-label">Bugs</span>
                                        <span class="stat-value" id="bugs-count">0</span>
                                    </div>
                                </div>
                            </div>
                            
                            <div class="sidebar-section">
                                <h4>🏷️ Filter by Category</h4>
                                <div class="filter-options" id="category-filters">
                                    <label class="filter-option">
                                        <input type="checkbox" value="all" checked> All
                                    </label>
                                    <label class="filter-option">
                                        <input type="checkbox" value="bug"> Bugs
                                    </label>
                                    <label class="filter-option">
                                        <input type="checkbox" value="calculation"> Calculation
                                    </label>
                                    <label class="filter-option">
                                        <input type="checkbox" value="ui"> UI Issues
                                    </label>
                                    <label class="filter-option">
                                        <input type="checkbox" value="feature"> Features
                                    </label>
                                    <label class="filter-option">
                                        <input type="checkbox" value="feedback"> Feedback
                                    </label>
                                    <label class="filter-option">
                                        <input type="checkbox" value="other"> Other
                                    </label>
                                </div>
                            </div>
                            
                            <div class="sidebar-section">
                                <h4>🔥 Filter by Priority</h4>
                                <div class="filter-options" id="priority-filters">
                                    <label class="filter-option">
                                        <input type="checkbox" value="all" checked> All
                                    </label>
                                    <label class="filter-option">
                                        <input type="checkbox" value="low"> Low
                                    </label>
                                    <label class="filter-option">
                                        <input type="checkbox" value="medium"> Medium
                                    </label>
                                    <label class="filter-option">
                                        <input type="checkbox" value="high"> High
                                    </label>
                                    <label class="filter-option">
                                        <input type="checkbox" value="critical"> Critical
                                    </label>
                                </div>
                            </div>
                            
                            <div class="sidebar-section">
                                <h4>✅ Filter by Status</h4>
                                <div class="filter-options" id="status-filters">
                                    <label class="filter-option">
                                        <input type="checkbox" value="all" checked> All
                                    </label>
                                    <label class="filter-option">
                                        <input type="checkbox" value="pending"> Pending
                                    </label>
                                    <label class="filter-option">
                                        <input type="checkbox" value="in-progress"> In Progress
                                    </label>
                                    <label class="filter-option">
                                        <input type="checkbox" value="resolved"> Resolved
                                    </label>
                                    <label class="filter-option">
                                        <input type="checkbox" value="closed"> Closed
                                    </label>
                                </div>
                            </div>
                            
                            <div class="sidebar-section">
                                <h4>🧩 Filter by Module</h4>
                                <div class="filter-options" id="module-filters">
                                    <label class="filter-option">
                                        <input type="checkbox" value="all" checked> All
                                    </label>
                                    <label class="filter-option">
                                        <input type="checkbox" value="calculator"> Calculator
                                    </label>
                                    <label class="filter-option">
                                        <input type="checkbox" value="algebra"> Algebra
                                    </label>
                                    <label class="filter-option">
                                        <input type="checkbox" value="geometry"> Geometry
                                    </label>
                                    <label class="filter-option">
                                        <input type="checkbox" value="calculus"> Calculus
                                    </label>
                                    <label class="filter-option">
                                        <input type="checkbox" value="statistics"> Statistics
                                    </label>
                                    <label class="filter-option">
                                        <input type="checkbox" value="matrix"> Matrix
                                    </label>
                                    <label class="filter-option">
                                        <input type="checkbox" value="converter"> Converter
                                    </label>
                                    <label class="filter-option">
                                        <input type="checkbox" value="finance"> Finance
                                    </label>
                                    <label class="filter-option">
                                        <input type="checkbox" value="graphing"> Graphing
                                    </label>
                                    <label class="filter-option">
                                        <input type="checkbox" value="other"> Other
                                    </label>
                                </div>
                            </div>
                        </div>
                        
                        <div class="community-main-content">
                            <div class="error-state">
                                <p>❌ Failed to load reports: ${error.message}</p>
                                <button class="btn-secondary" onclick="fetchAndDisplayReports()">Retry</button>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        }
    }
}

// Fetch and display reports
async function fetchAndDisplayReports() {
    try {
        const response = await fetch('/api/feedback');
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        
        const reports = await response.json();
        displayReports(reports);
    } catch (error) {
        console.error('Failed to fetch reports:', error);
        const communityView = document.getElementById('community-view');
        if (communityView) {
            communityView.querySelector('.community-main-content').innerHTML = `
                <div class="error-state">
                    <p>❌ Failed to load reports: ${error.message}</p>
                    <button class="btn-secondary" onclick="fetchAndDisplayReports()">Retry</button>
                </div>
            `;
        }
    }
}

// Display reports in the community view
function displayReports(reports) {
    const communityView = document.getElementById('community-view');
    if (!communityView) return;
    
    const contentArea = communityView.querySelector('.community-main-content');
    if (!contentArea) return;
    
    // Update sidebar statistics
    updateSidebarStats(reports);
    
    if (!reports || reports.length === 0) {
        contentArea.innerHTML = `
            <div class="no-reports">
                <span class="no-reports-icon">📭</span>
                <p>No reports submitted yet</p>
                <button class="btn-primary" onclick="document.getElementById('submit-report').click()">Submit Your First Report</button>
            </div>
        `;
        return;
    }
    
    // Sort reports by creation date (newest first)
    reports.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    
    contentArea.innerHTML = `
        <div class="reports-stats">
            <div class="stats-grid">
                <div class="stat-item">
                    <div class="stat-value">${reports.length}</div>
                    <div class="stat-label">Total Reports</div>
                </div>
                <div class="stat-item">
                    <div class="stat-value">${reports.filter(r => r.status === 'pending').length}</div>
                    <div class="stat-label">Pending</div>
                </div>
                <div class="stat-item">
                    <div class="stat-value">${reports.filter(r => r.status === 'resolved').length}</div>
                    <div class="stat-label">Resolved</div>
                </div>
                <div class="stat-item">
                    <div class="stat-value">${reports.filter(r => r.category === 'bug').length}</div>
                    <div class="stat-label">Bugs</div>
                </div>
            </div>
        </div>
        
        <div class="reports-list">
            ${reports.map(report => `
                <div class="report-item" data-id="${report.id}" 
                     data-category="${report.category}" 
                     data-priority="${report.priority}" 
                     data-status="${report.status}"
                     data-module="${report.module || 'other'}">
                    <div class="report-header">
                        <span class="report-category ${report.category}">${getCategoryEmoji(report.category)}</span>
                        <span class="report-title">${escapeHtml(report.title)}</span>
                        <span class="report-status ${report.status}">${report.status}</span>
                        <span class="report-priority ${report.priority}">${report.priority}</span>
                    </div>
                    <div class="report-meta">
                        <span class="report-id">${report.id}</span>
                        <span class="report-date">${formatDate(report.createdAt)}</span>
                        ${report.module ? `<span class="report-module">${report.module}</span>` : ''}
                    </div>
                    <div class="report-description">${escapeHtml(report.description)}</div>
                    <div class="report-actions">
                        <select class="status-select" onchange="updateReportStatus('${report.id}', this.value)" title="Update status">
                            <option value="pending" ${report.status === 'pending' ? 'selected' : ''}>Pending</option>
                            <option value="in-progress" ${report.status === 'in-progress' ? 'selected' : ''}>In Progress</option>
                            <option value="resolved" ${report.status === 'resolved' ? 'selected' : ''}>Resolved</option>
                            <option value="closed" ${report.status === 'closed' ? 'selected' : ''}>Closed</option>
                        </select>
                    </div>
                </div>
            `).join('')}
        </div>
    `;
    
    // Add event listeners for filter checkboxes
    setupFilterEventListeners();
}

// Update sidebar statistics
function updateSidebarStats(reports) {
    const total = reports.length;
    const pending = reports.filter(r => r.status === 'pending').length;
    const resolved = reports.filter(r => r.status === 'resolved').length;
    const bugs = reports.filter(r => r.category === 'bug').length;
    
    document.getElementById('total-reports-count').textContent = total;
    document.getElementById('pending-reports-count').textContent = pending;
    document.getElementById('resolved-reports-count').textContent = resolved;
    document.getElementById('bugs-count').textContent = bugs;
}

// Set up filter event listeners
function setupFilterEventListeners() {
    // Add change listeners for all filter checkboxes
    const allCheckboxes = document.querySelectorAll('.filter-options input[type="checkbox"]');
    allCheckboxes.forEach(checkbox => {
        // Remove existing listeners to avoid duplicates
        checkbox.removeEventListener('change', filterReports);
        checkbox.addEventListener('change', filterReports);
    });
}

// Filter reports based on sidebar selections
function filterReports() {
    const reports = document.querySelectorAll('.report-item');
    
    // Get selected filters
    const categoryFilters = Array.from(document.querySelectorAll('#category-filters input[type="checkbox"]:checked')).map(cb => cb.value);
    const priorityFilters = Array.from(document.querySelectorAll('#priority-filters input[type="checkbox"]:checked')).map(cb => cb.value);
    const statusFilters = Array.from(document.querySelectorAll('#status-filters input[type="checkbox"]:checked')).map(cb => cb.value);
    const moduleFilters = Array.from(document.querySelectorAll('#module-filters input[type="checkbox"]:checked')).map(cb => cb.value);
    
    // Apply filters
    reports.forEach(report => {
        const category = report.dataset.category;
        const priority = report.dataset.priority;
        const status = report.dataset.status;
        const module = report.dataset.module;
        
        // Check if report matches all filter criteria
        const matchesCategory = categoryFilters.includes('all') || categoryFilters.includes(category);
        const matchesPriority = priorityFilters.includes('all') || priorityFilters.includes(priority);
        const matchesStatus = statusFilters.includes('all') || statusFilters.includes(status);
        const matchesModule = moduleFilters.includes('all') || moduleFilters.includes(module);
        
        if (matchesCategory && matchesPriority && matchesStatus && matchesModule) {
            report.style.display = 'block';
        } else {
            report.style.display = 'none';
        }
    });
}

// Helper function to get category emoji
function getCategoryEmoji(category) {
    const emojis = {
        'bug': '🐛',
        'calculation': '🔢',
        'ui': '🎨',
        'feature': '✨',
        'feedback': '💬',
        'other': '📋'
    };
    return emojis[category] || '📋';
}

// Helper function to format date
function formatDate(dateStr) {
    const date = new Date(dateStr);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

// Helper function to escape HTML
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Update report status
async function updateReportStatus(id, status) {
    try {
        const response = await fetch(`/api/feedback/${id}`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ status: status, updatedAt: new Date().toISOString() })
        });

        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        
        const result = await response.json();
        console.log('Report status updated:', result);
        
        // Refresh the reports display
        await fetchAndDisplayReports();
        
        return result;
    } catch (error) {
        console.error('Error updating report status:', error);
        alert('Failed to update report status');
    }
}

// Load dashboard content
async function loadDashboardContent() {
    try {
        console.log('Loading dashboard content...');
        const dashboardView = document.getElementById('dashboard-view');
        if (!dashboardView) {
            console.error('Dashboard view element not found');
            return;
        }
        
        dashboardView.innerHTML = `
            <div class="dashboard-wrapper glass-panel">
                <div class="dashboard-header">
                    <h2>🔧 Developer Panel</h2>
                </div>
                
                <div class="dashboard-content">
                    <div class="dev-section">
                        <h3>📊 App Analytics</h3>
                        <div class="stats-grid">
                            <div class="stat-card">
                                <div class="stat-value" id="active-users">0</div>
                                <div class="stat-label">Active Users</div>
                            </div>
                            <div class="stat-card">
                                <div class="stat-value" id="total-sessions">0</div>
                                <div class="stat-label">Total Sessions</div>
                            </div>
                            <div class="stat-card">
                                <div class="stat-value" id="feedback-reports">0</div>
                                <div class="stat-label">Feedback Reports</div>
                            </div>
                            <div class="stat-card">
                                <div class="stat-value" id="modules-used">0</div>
                                <div class="stat-label">Modules Used</div>
                            </div>
                        </div>
                    </div>
                    
                    <div class="dev-section">
                        <h3>🛠️ Developer Tools</h3>
                        <div class="dev-tools-grid">
                            <button class="action-btn premium-btn" onclick="openDevConsole()">💻 Open Dev Console</button>
                            <button class="action-btn premium-btn" onclick="clearFeedback()">🗑️ Clear Feedback</button>
                            <button class="action-btn premium-btn" onclick="simulateError()">⚠️ Simulate Error</button>
                            <button class="action-btn premium-btn" onclick="toggleDebugMode()" id="debug-mode-btn">🐛 Toggle Debug Mode</button>
                        </div>
                    </div>
                    
                    <div class="dev-section">
                        <h3>⚙️ System Information</h3>
                        <div class="system-info">
                            <div class="info-item">
                                <span class="info-label">App Version:</span>
                                <span class="info-value" id="app-version">1.0.0</span>
                            </div>
                            <div class="info-item">
                                <span class="info-label">Server Status:</span>
                                <span class="info-value" id="server-status">Unknown</span>
                            </div>
                            <div class="info-item">
                                <span class="info-label">Uptime:</span>
                                <span class="info-value" id="server-uptime">0s</span>
                            </div>
                            <div class="info-item">
                                <span class="info-label">Environment:</span>
                                <span class="info-value" id="server-env">development</span>
                            </div>
                        </div>
                    </div>
                    
                    <div class="dev-section">
                        <h3>📈 Recent Activity</h3>
                        <div class="activity-log" id="activity-log">
                            <div class="log-entry">Loading recent activity...</div>
                        </div>
                    </div>
                    
                    <div class="dev-section">
                        <h3>🔧 Server Management</h3>
                        <div class="server-controls">
                            <button class="action-btn premium-btn" onclick="restartServer()">🔄 Restart Server</button>
                            <button class="action-btn premium-btn" onclick="backupData()">💾 Backup Data</button>
                            <button class="action-btn premium-btn" onclick="restoreData()">📤 Restore Data</button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        console.log('Developer dashboard loaded successfully');
        
        // Load initial stats
        await loadDevDashboardData();
        
    } catch (error) {
        console.error('Error loading dashboard:', error);
        const dashboardView = document.getElementById('dashboard-view');
        if (dashboardView) {
            dashboardView.innerHTML = `
                <div class="error-state">
                    <h3>Dashboard Error</h3>
                    <p>Unable to load dashboard. Error: ${error.message}</p>
                    <p>Please check the browser console for more details.</p>
                </div>
            `;
        }
    }
}
// Save and apply settings
function saveAndApplySettings() {
    console.log('Save and apply settings clicked');
    
    // Save all current settings
    const theme = document.getElementById('theme-select').value;
    const accent = document.getElementById('accent-color').value;
    const opacity = document.getElementById('bg-opacity').value;
    const buttonStyle = document.getElementById('button-style').value;
    const animations = document.getElementById('enable-animations').checked;
    const buttonSize = document.getElementById('button-size').value;
    const displayFont = document.getElementById('display-font').value;
    const showHistory = document.getElementById('show-history').checked;
    const historyLength = document.getElementById('history-length').value;
    const decimals = document.getElementById('decimal-places').value;
    const includeHistory = document.getElementById('include-history').checked;
    const autoCalc = document.getElementById('auto-calculate').checked;
    const autoClear = document.getElementById('auto-clear').checked;
    const soundEffects = document.getElementById('sound-effects').checked;
    const highContrast = document.getElementById('high-contrast').checked;
    const reducedAnimations = document.getElementById('reduced-animations').checked;
    const keyboardShortcuts = document.getElementById('keyboard-shortcuts').checked;
    
    console.log('Current values:', { theme, accent, opacity, buttonStyle, animations, buttonSize, displayFont, highContrast, reducedAnimations });
    
    // Save to localStorage
    localStorage.setItem('omnimath-theme', theme);
    localStorage.setItem('omnimath-accent', accent);
    localStorage.setItem('omnimath-opacity', opacity);
    localStorage.setItem('omnimath-button-style', buttonStyle);
    localStorage.setItem('omnimath-animations', animations);
    localStorage.setItem('omnimath-button-size', buttonSize);
    localStorage.setItem('omnimath-display-font', displayFont);
    localStorage.setItem('omnimath-show-history', showHistory);
    localStorage.setItem('omnimath-history-length', historyLength);
    localStorage.setItem('omnimath-decimals', decimals);
    localStorage.setItem('omnimath-history', includeHistory);
    localStorage.setItem('omnimath-auto-calc', autoCalc);
    localStorage.setItem('omnimath-auto-clear', autoClear);
    localStorage.setItem('omnimath-sound-effects', soundEffects);
    localStorage.setItem('omnimath-high-contrast', highContrast);
    localStorage.setItem('omnimath-reduced-animations', reducedAnimations);
    localStorage.setItem('omnimath-keyboard-shortcuts', keyboardShortcuts);
    
    // Apply settings immediately
    document.documentElement.setAttribute('data-theme', theme);
    document.documentElement.style.setProperty('--primary', accent);
    document.documentElement.style.setProperty('--gradient-main', `linear-gradient(135deg, ${accent}, #8b5cf6)`);
    document.documentElement.setAttribute('data-button-style', buttonStyle);
    document.documentElement.setAttribute('data-button-size', buttonSize);
    document.documentElement.setAttribute('data-display-font', displayFont);
    
    // Update theme button icon
    const themeBtn = document.getElementById('theme-btn');
    if (themeBtn) {
        themeBtn.textContent = theme === 'dark' ? '☀️' : '🌙';
    }
    
    // Apply animations settings
    if (!animations) {
        document.body.classList.add('no-animations');
    } else {
        document.body.classList.remove('no-animations');
    }
    
    // Apply high contrast
    document.body.classList.toggle('high-contrast', highContrast);
    
    // Apply reduced animations
    document.body.classList.toggle('reduced-animations', reducedAnimations);
    
    // Update background opacity
    const opacityValue = opacity / 100;
    document.documentElement.style.setProperty('--glass-opacity', opacityValue.toString());
    
    console.log('Settings applied to DOM');
    
    // Show confirmation
    const saveBtn = document.querySelector('.save-settings-btn');
    const originalText = saveBtn.textContent;
    saveBtn.textContent = '✅ Applied!';
    
    // Reset button text after delay
    setTimeout(() => {
        saveBtn.textContent = originalText;
    }, 2000);
    
    // Force CSS recalculation to apply changes
    const styleSheets = document.styleSheets;
    if (styleSheets.length > 0) {
        const mainSheet = styleSheets[0];
        if (mainSheet && mainSheet.cssRules) {
            // Trigger a style recalculation
            document.body.style.display = 'none';
            document.body.offsetHeight; // Trigger reflow
            document.body.style.display = '';
        }
    }
}
// Load user settings from localStorage
function loadUserSettings() {
    // Load theme
    const savedTheme = localStorage.getItem('omnimath-theme') || 'dark';
    document.getElementById('theme-select').value = savedTheme;
    
    // Load accent color
    const savedAccent = localStorage.getItem('omnimath-accent') || '#3b82f6';
    document.getElementById('accent-color').value = savedAccent;
    
    // Load background opacity
    const savedOpacity = localStorage.getItem('omnimath-opacity') || '30';
    document.getElementById('bg-opacity').value = savedOpacity;
    document.getElementById('bg-opacity-value').textContent = savedOpacity + '%';
    
    // Load button style
    const savedButtonStyle = localStorage.getItem('omnimath-button-style') || 'rounded';
    document.getElementById('button-style').value = savedButtonStyle;
    
    // Load animations setting
    const animationsEnabled = localStorage.getItem('omnimath-animations') !== 'false';
    document.getElementById('enable-animations').checked = animationsEnabled;
    
    // Load button size
    const savedButtonSize = localStorage.getItem('omnimath-button-size') || 'normal';
    document.getElementById('button-size').value = savedButtonSize;
    
    // Load display font size
    const savedDisplayFont = localStorage.getItem('omnimath-display-font') || 'medium';
    document.getElementById('display-font').value = savedDisplayFont;
    
    // Load history display setting
    const showHistory = localStorage.getItem('omnimath-show-history') !== 'false';
    document.getElementById('show-history').checked = showHistory;
    
    // Load history length
    const savedHistoryLength = localStorage.getItem('omnimath-history-length') || '10';
    document.getElementById('history-length').value = savedHistoryLength;
    
    // Load decimal places
    const savedDecimals = localStorage.getItem('omnimath-decimals') || '2';
    document.getElementById('decimal-places').value = savedDecimals;
    
    // Load history setting
    const includeHistory = localStorage.getItem('omnimath-history') !== 'false';
    document.getElementById('include-history').checked = includeHistory;
    
    // Load auto-calculate setting
    const autoCalculate = localStorage.getItem('omnimath-auto-calc') !== 'false';
    document.getElementById('auto-calculate').checked = autoCalculate;
    
    // Load auto-clear setting
    const autoClear = localStorage.getItem('omnimath-auto-clear') === 'true';
    document.getElementById('auto-clear').checked = autoClear;
    
    // Load sound effects setting
    const soundEffects = localStorage.getItem('omnimath-sound-effects') === 'true';
    document.getElementById('sound-effects').checked = soundEffects;
    
    // Load high contrast setting
    const highContrast = localStorage.getItem('omnimath-high-contrast') === 'true';
    document.getElementById('high-contrast').checked = highContrast;
    
    // Load reduced animations setting
    const reducedAnimations = localStorage.getItem('omnimath-reduced-animations') === 'true';
    document.getElementById('reduced-animations').checked = reducedAnimations;
    
    // Load keyboard shortcuts setting
    const keyboardShortcuts = localStorage.getItem('omnimath-keyboard-shortcuts') !== 'false';
    document.getElementById('keyboard-shortcuts').checked = keyboardShortcuts;
    
    // Apply loaded settings to the UI
    applySettings();
}

// Apply all loaded settings to the UI
function applySettings() {
    // Apply theme
    const theme = localStorage.getItem('omnimath-theme') || 'dark';
    document.documentElement.setAttribute('data-theme', theme);
    
    // Apply accent color
    const accent = localStorage.getItem('omnimath-accent') || '#3b82f6';
    document.documentElement.style.setProperty('--primary', accent);
    document.documentElement.style.setProperty('--gradient-main', `linear-gradient(135deg, ${accent}, #8b5cf6)`);
    
    // Apply button style
    const buttonStyle = localStorage.getItem('omnimath-button-style') || 'rounded';
    document.documentElement.setAttribute('data-button-style', buttonStyle);
    
    // Apply button size
    const buttonSize = localStorage.getItem('omnimath-button-size') || 'normal';
    document.documentElement.setAttribute('data-button-size', buttonSize);
    
    // Apply display font size
    const displayFont = localStorage.getItem('omnimath-display-font') || 'medium';
    document.documentElement.setAttribute('data-display-font', displayFont);
    
    // Apply animations
    const animationsEnabled = localStorage.getItem('omnimath-animations') !== 'false';
    if (!animationsEnabled) {
        document.body.classList.add('no-animations');
    } else {
        document.body.classList.remove('no-animations');
    }
    
    // Apply high contrast
    const highContrast = localStorage.getItem('omnimath-high-contrast') === 'true';
    document.body.classList.toggle('high-contrast', highContrast);
    
    // Apply reduced animations
    const reducedAnimations = localStorage.getItem('omnimath-reduced-animations') === 'true';
    document.body.classList.toggle('reduced-animations', reducedAnimations);
}

// Theme change handler
function changeTheme(theme) {
    localStorage.setItem('omnimath-theme', theme);
    document.documentElement.setAttribute('data-theme', theme);
    
    // Update theme button icon
    const themeBtn = document.getElementById('theme-btn');
    if (themeBtn) {
        themeBtn.textContent = theme === 'dark' ? '☀️' : '🌙';
    }
}

// Change accent color
function changeAccentColor(color) {
    localStorage.setItem('omnimath-accent', color);
    document.documentElement.style.setProperty('--primary', color);
    document.documentElement.style.setProperty('--gradient-main', `linear-gradient(135deg, ${color}, #8b5cf6)`);
}

// Change background opacity
function changeBackgroundOpacity(opacity) {
    document.getElementById('bg-opacity-value').textContent = opacity + '%';
    localStorage.setItem('omnimath-opacity', opacity);
    
    const opacityValue = opacity / 100;
    document.documentElement.style.setProperty('--glass-opacity', opacityValue);
}

// Change button style
function changeButtonStyle(style) {
    localStorage.setItem('omnimath-button-style', style);
    document.documentElement.setAttribute('data-button-style', style);
}

// Toggle animations
function toggleAnimations(enabled) {
    localStorage.setItem('omnimath-animations', enabled);
    if (!enabled) {
        document.body.classList.add('no-animations');
    } else {
        document.body.classList.remove('no-animations');
    }
}

// Change button size
function changeButtonSize(size) {
    localStorage.setItem('omnimath-button-size', size);
    document.documentElement.setAttribute('data-button-size', size);
}

// Change display font size
function changeDisplayFontSize(size) {
    localStorage.setItem('omnimath-display-font', size);
    document.documentElement.setAttribute('data-display-font', size);
}

// Toggle history display
function toggleHistoryDisplay(show) {
    localStorage.setItem('omnimath-show-history', show);
    // This would affect the calculator display in a real implementation
}

// Change history length
function changeHistoryLength(length) {
    localStorage.setItem('omnimath-history-length', length);
}

// Change decimal places
function changeDecimalPlaces(decimals) {
    localStorage.setItem('omnimath-decimals', decimals);
}

// Toggle history
function toggleHistory(enabled) {
    localStorage.setItem('omnimath-history', enabled);
}

// Toggle auto-calculate
function toggleAutoCalculate(enabled) {
    localStorage.setItem('omnimath-auto-calc', enabled);
}

// Toggle auto-clear
function toggleAutoClear(enabled) {
    localStorage.setItem('omnimath-auto-clear', enabled);
}

// Toggle sound effects
function toggleSoundEffects(enabled) {
    localStorage.setItem('omnimath-sound-effects', enabled);
}

// Toggle high contrast
function toggleHighContrast(enabled) {
    localStorage.setItem('omnimath-high-contrast', enabled);
    document.body.classList.toggle('high-contrast', enabled);
}

// Toggle reduced animations
function toggleReducedAnimations(enabled) {
    localStorage.setItem('omnimath-reduced-animations', enabled);
    document.body.classList.toggle('reduced-animations', enabled);
}

// Toggle keyboard shortcuts
function toggleKeyboardShortcuts(enabled) {
    localStorage.setItem('omnimath-keyboard-shortcuts', enabled);
}

// Export settings
function exportSettings() {
    const settings = {
        theme: localStorage.getItem('omnimath-theme'),
        accent: localStorage.getItem('omnimath-accent'),
        opacity: localStorage.getItem('omnimath-opacity'),
        buttonStyle: localStorage.getItem('omnimath-button-style'),
        animations: localStorage.getItem('omnimath-animations'),
        buttonSize: localStorage.getItem('omnimath-button-size'),
        displayFont: localStorage.getItem('omnimath-display-font'),
        showHistory: localStorage.getItem('omnimath-show-history'),
        historyLength: localStorage.getItem('omnimath-history-length'),
        decimals: localStorage.getItem('omnimath-decimals'),
        includeHistory: localStorage.getItem('omnimath-history'),
        autoCalc: localStorage.getItem('omnimath-auto-calc'),
        autoClear: localStorage.getItem('omnimath-auto-clear'),
        soundEffects: localStorage.getItem('omnimath-sound-effects'),
        highContrast: localStorage.getItem('omnimath-high-contrast'),
        reducedAnimations: localStorage.getItem('omnimath-reduced-animations'),
        keyboardShortcuts: localStorage.getItem('omnimath-keyboard-shortcuts'),
        timestamp: new Date().toISOString()
    };
    
    const dataStr = JSON.stringify(settings, null, 2);
    const dataBlob = new Blob([dataStr], {type: 'application/json'});
    const url = URL.createObjectURL(dataBlob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = 'omnimath-settings.json';
    link.click();
    
    URL.revokeObjectURL(url);
}

// Import settings
function importSettings() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    
    input.onchange = e => {
        const file = e.target.files[0];
        const reader = new FileReader();
        
        reader.onload = function(e) {
            try {
                const settings = JSON.parse(e.target.result);
                
                // Apply each setting
                if (settings.theme) localStorage.setItem('omnimath-theme', settings.theme);
                if (settings.accent) localStorage.setItem('omnimath-accent', settings.accent);
                if (settings.opacity) localStorage.setItem('omnimath-opacity', settings.opacity);
                if (settings.buttonStyle) localStorage.setItem('omnimath-button-style', settings.buttonStyle);
                if (settings.animations) localStorage.setItem('omnimath-animations', settings.animations);
                if (settings.buttonSize) localStorage.setItem('omnimath-button-size', settings.buttonSize);
                if (settings.displayFont) localStorage.setItem('omnimath-display-font', settings.displayFont);
                if (settings.showHistory) localStorage.setItem('omnimath-show-history', settings.showHistory);
                if (settings.historyLength) localStorage.setItem('omnimath-history-length', settings.historyLength);
                if (settings.decimals) localStorage.setItem('omnimath-decimals', settings.decimals);
                if (settings.includeHistory) localStorage.setItem('omnimath-history', settings.includeHistory);
                if (settings.autoCalc) localStorage.setItem('omnimath-auto-calc', settings.autoCalc);
                if (settings.autoClear) localStorage.setItem('omnimath-auto-clear', settings.autoClear);
                if (settings.soundEffects) localStorage.setItem('omnimath-sound-effects', settings.soundEffects);
                if (settings.highContrast) localStorage.setItem('omnimath-high-contrast', settings.highContrast);
                if (settings.reducedAnimations) localStorage.setItem('omnimath-reduced-animations', settings.reducedAnimations);
                if (settings.keyboardShortcuts) localStorage.setItem('omnimath-keyboard-shortcuts', settings.keyboardShortcuts);
                
                // Reload settings
                loadUserSettings();
                alert('Settings imported successfully!');
            } catch (error) {
                alert('Error importing settings: ' + error.message);
            }
        };
        
        reader.readAsText(file);
    };
    
    input.click();
}

// Reset settings
function resetSettings() {
    if (confirm('Are you sure you want to reset all settings to default?')) {
        // Clear only OmniMath settings, not all localStorage
        const keysToRemove = [];
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key && key.startsWith('omnimath-')) {
                keysToRemove.push(key);
            }
        }
        
        keysToRemove.forEach(key => localStorage.removeItem(key));
        
        // Reload settings
        loadUserSettings();
        location.reload();
    }
}

// Load developer dashboard data
async function loadDevDashboardData() {
    try {
        console.log('Loading developer dashboard data...');
        
        // Fetch server status
        try {
            const statusResponse = await fetch('/api/server/status');
            if (statusResponse.ok) {
                const status = await statusResponse.json();
                
                // Update system information
                document.getElementById('app-version').textContent = status.version || '2.1.0';
                document.getElementById('server-status').textContent = status.status || 'Online';
                document.getElementById('server-env').textContent = status.platform || 'development';
                
                // Update uptime with server uptime
                const uptimeElement = document.getElementById('server-uptime');
                if (uptimeElement) {
                    uptimeElement.textContent = `${status.uptime || 0}s`;
                }
            } else {
                // Fallback values
                document.getElementById('app-version').textContent = '2.1.0';
                document.getElementById('server-status').textContent = 'Online';
                document.getElementById('server-env').textContent = 'development';
            }
        } catch (statusError) {
            console.error('Error fetching server status:', statusError);
            // Fallback values
            document.getElementById('app-version').textContent = '2.1.0';
            document.getElementById('server-status').textContent = 'Online';
            document.getElementById('server-env').textContent = 'development';
        }
        
        // Fetch app statistics
        try {
            const statsResponse = await fetch('/api/app/stats');
            if (statsResponse.ok) {
                const stats = await statsResponse.json();
                
                // Update stats with actual data if available
                const activeUsersEl = document.getElementById('active-users');
                if (activeUsersEl) activeUsersEl.textContent = stats.activeUsers || 0;
                
                const totalSessionsEl = document.getElementById('total-sessions');
                if (totalSessionsEl) totalSessionsEl.textContent = stats.sessions || 0;
                
                const feedbackReportsEl = document.getElementById('feedback-reports');
                if (feedbackReportsEl) feedbackReportsEl.textContent = stats.feedbackCount || 0;
                
                const modulesUsedEl = document.getElementById('modules-used');
                if (modulesUsedEl) modulesUsedEl.textContent = stats.modulesUsed || 0;
            } else {
                console.error('Failed to fetch app stats:', statsResponse.status, statsResponse.statusText);
                // Fallback values
                setFallbackValues();
            }
        } catch (statsError) {
            console.error('API error when fetching app stats:', statsError);
            // Fallback values
            setFallbackValues();
        }
        
        // Load recent activity from logs
        try {
            const logsResponse = await fetch('/api/logs');
            if (logsResponse.ok) {
                const logs = await logsResponse.json();
                
                const activityLog = document.getElementById('activity-log');
                if (activityLog) {
                    activityLog.innerHTML = logs.map(log => `
                        <div class="log-entry">
                            [${new Date(log.timestamp).toLocaleTimeString()}] 
                            <span class="log-level ${log.level}">${log.level}</span>: ${log.message}
                        </div>
                    `).join('');
                }
            } else {
                // Fallback to default log
                const activityLog = document.getElementById('activity-log');
                if (activityLog) {
                    activityLog.innerHTML = `
                        <div class="log-entry">[${new Date().toLocaleTimeString()}] Server started</div>
                        <div class="log-entry">[${new Date(Date.now() - 300000).toLocaleTimeString()}] User logged in</div>
                        <div class="log-entry">[${new Date(Date.now() - 600000).toLocaleTimeString()}] Feedback received</div>
                        <div class="log-entry">[${new Date(Date.now() - 900000).toLocaleTimeString()}] Module loaded: calculator</div>
                    `;
                }
            }
        } catch (logsError) {
            console.error('API error when fetching logs:', logsError);
            const activityLog = document.getElementById('activity-log');
            if (activityLog) {
                activityLog.innerHTML = `<div class="log-entry">Error loading logs: ${logsError.message}</div>`;
            }
        }
        
        console.log('Developer dashboard data loaded successfully');
        
        // Set up live updates
        setupLiveUpdates();
        
    } catch (error) {
        console.error('Error in loadDevDashboardData:', error);
        
        // Set fallback values
        setFallbackValues();
        
        const activityLog = document.getElementById('activity-log');
        if (activityLog) {
            activityLog.innerHTML = `<div class="log-entry">Error loading data: ${error.message}</div>`;
        }
    }
}

// Set up live updates for the dashboard
function setupLiveUpdates() {
    // Clear any existing intervals
    if (window.devDashboardInterval) {
        clearInterval(window.devDashboardInterval);
    }
    
    // Update dashboard every 5 seconds
    window.devDashboardInterval = setInterval(async () => {
        try {
            // Update server status
            const statusResponse = await fetch('/api/server/status');
            if (statusResponse.ok) {
                const status = await statusResponse.json();
                
                const uptimeElement = document.getElementById('server-uptime');
                if (uptimeElement) {
                    uptimeElement.textContent = `${status.uptime || 0}s`;
                }
            }
            
            // Update app stats
            const statsResponse = await fetch('/api/app/stats');
            if (statsResponse.ok) {
                const stats = await statsResponse.json();
                
                const activeUsersEl = document.getElementById('active-users');
                if (activeUsersEl) activeUsersEl.textContent = stats.activeUsers || 0;
                
                const totalSessionsEl = document.getElementById('total-sessions');
                if (totalSessionsEl) totalSessionsEl.textContent = stats.sessions || 0;
                
                const feedbackReportsEl = document.getElementById('feedback-reports');
                if (feedbackReportsEl) feedbackReportsEl.textContent = stats.feedbackCount || 0;
                
                const modulesUsedEl = document.getElementById('modules-used');
                if (modulesUsedEl) modulesUsedEl.textContent = stats.modulesUsed || 0;
            }
            
            // Update logs if needed
            const logsResponse = await fetch('/api/logs');
            if (logsResponse.ok) {
                const logs = await logsResponse.json();
                
                const activityLog = document.getElementById('activity-log');
                if (activityLog) {
                    activityLog.innerHTML = logs.map(log => `
                        <div class="log-entry">
                            [${new Date(log.timestamp).toLocaleTimeString()}] 
                            <span class="log-level ${log.level}">${log.level}</span>: ${log.message}
                        </div>
                    `).join('');
                }
            }
        } catch (error) {
            console.error('Error updating live dashboard:', error);
        }
    }, 5000); // Update every 5 seconds
}

// Helper function to set fallback values
function setFallbackValues() {
    const activeUsersEl = document.getElementById('active-users');
    if (activeUsersEl) activeUsersEl.textContent = '1';
    
    const totalSessionsEl = document.getElementById('total-sessions');
    if (totalSessionsEl) totalSessionsEl.textContent = '5';
    
    const feedbackReportsEl = document.getElementById('feedback-reports');
    if (feedbackReportsEl) feedbackReportsEl.textContent = '12';
    
    const modulesUsedEl = document.getElementById('modules-used');
    if (modulesUsedEl) modulesUsedEl.textContent = '8';
}

// Developer functions
function openDevConsole() {
    console.log('Opening developer console...');
    alert('Developer console opened. Check browser console for details.');
}

function clearFeedback() {
    console.log('Clear feedback button clicked');
    if (confirm('Are you sure you want to clear all feedback?')) {
        fetch('/api/feedback', {
            method: 'DELETE'
        })
        .then(response => {
            console.log('Response received:', response);
            if (response.ok) {
                alert('All feedback cleared successfully!');
                loadDevDashboardData(); // Refresh the dashboard
            } else {
                alert('Error clearing feedback');
            }
        })
        .catch(error => {
            console.error('Error clearing feedback:', error);
            alert('Error clearing feedback');
        });
    }
}

function simulateError() {
    console.error('Simulated error for testing purposes');
    alert('Error simulated. Check browser console for details.');
}

function toggleDebugMode() {
    console.log('Toggle debug mode clicked');
    const debugBtn = document.getElementById('debug-mode-btn');
    if (!debugBtn) {
        console.error('Debug button not found');
        return;
    }
    
    const isDebugMode = debugBtn.textContent.includes('Disable');
    
    if (isDebugMode) {
        fetch('/api/settings', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ debugMode: false })
        })
        .then(response => {
            console.log('Debug mode response:', response);
            return response.json();
        })
        .then(data => {
            if (data.success) {
                debugBtn.textContent = '🐛 Toggle Debug Mode';
                debugBtn.classList.remove('active');
                console.log('Debug mode disabled');
            }
        })
        .catch(error => {
            console.error('Error disabling debug mode:', error);
        });
    } else {
        fetch('/api/settings', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ debugMode: true })
        })
        .then(response => {
            console.log('Debug mode response:', response);
            return response.json();
        })
        .then(data => {
            if (data.success) {
                debugBtn.textContent = '🐛 Disable Debug Mode';
                debugBtn.classList.add('active');
                console.log('Debug mode enabled');
            }
        })
        .catch(error => {
            console.error('Error enabling debug mode:', error);
        });
    }
}

function restartServer() {
    console.log('Restart server button clicked');
    if (confirm('Are you sure you want to restart the server? This will temporarily disconnect all users.')) {
        fetch('/api/server/restart', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({})
        })
        .then(response => {
            console.log('Server restart response:', response);
            if (response.ok) {
                console.log('Server restart initiated...');
                alert('Server restart initiated. The server will restart in a few seconds.');
            } else {
                alert('Error restarting server');
            }
        })
        .catch(error => {
            console.error('Error restarting server:', error);
            alert('Error restarting server');
        });
    }
}

function backupData() {
    console.log('Backup data button clicked');
    fetch('/api/backup', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({})
    })
    .then(response => {
        console.log('Backup response:', response);
        if (response.ok) {
            return response.json();
        }
        throw new Error('Backup failed');
    })
    .then(data => {
        console.log('Backup created:', data.backupFile);
        alert(`Data backup created successfully! File: ${data.backupFile}`);
        loadDevDashboardData(); // Refresh the dashboard
    })
    .catch(error => {
        console.error('Error creating backup:', error);
        alert('Error creating backup');
    });
}

function restoreData() {
    console.log('Restore data button clicked');
    if (confirm('Are you sure you want to restore data? This will overwrite current data.')) {
        // Get available backups
        fetch('/api/backup')
        .then(response => {
            console.log('Get backups response:', response);
            if (response.ok) {
                return response.json();
            }
            throw new Error('Failed to get backups');
        })
        .then(backups => {
            if (backups.length === 0) {
                alert('No backups available to restore');
                return;
            }
            
            // Show available backups and let user choose
            const backupNames = backups.map(backup => backup.name).join('\n');
            const backupName = prompt(`Available backups:\n${backupNames}\n\nEnter the backup file name to restore:`);
            
            if (backupName) {
                // Restore from selected backup
                fetch('/api/restore', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ backupFile: backupName })
                })
                .then(response => {
                    console.log('Restore response:', response);
                    if (response.ok) {
                        console.log('Data restored from backup:', backupName);
                        alert('Data restored successfully!');
                        loadDevDashboardData(); // Refresh the dashboard
                    } else {
                        alert('Error restoring data');
                    }
                })
                .catch(error => {
                    console.error('Error restoring data:', error);
                    alert('Error restoring data');
                });
            }
        })
        .catch(error => {
            console.error('Error getting backups:', error);
            alert('Error getting backups');
        });
    }
}

function setupInstallButton() {
    const installBtn = document.getElementById('install-btn');
    if (installBtn) {
        installBtn.addEventListener('click', async () => {
            if (deferredPrompt) {
                deferredPrompt.prompt();
                const { outcome } = await deferredPrompt.userChoice;
                console.log(`Install prompt outcome: ${outcome}`);

                if (outcome === 'accepted') {
                    console.log('User accepted the install prompt');
                } else {
                    console.log('User dismissed the install prompt');
                }

                deferredPrompt = null;
                installBtn.style.display = 'none';
            }
        });
    }
}
import { initVoiceControl } from './modules/voice.js';

// Start
document.addEventListener('DOMContentLoaded', () => {
    init();
    initVoiceControl();
    setupGlobalKeyboard();
    setupTouchHandling();
    setupViewportHandling();
});

function setupGlobalKeyboard() {
    document.addEventListener('keydown', (e) => {
        // Alt + Number to switch modules
        if (e.altKey && !e.ctrlKey && !e.shiftKey) {
            const key = e.key;
            const moduleMap = {
                '1': 'calculator',
                '2': 'algebra',
                '3': 'geometry',
                '4': 'calculus',
                '5': 'statistics',
                '6': 'matrix',
                '7': 'converter',
                '8': 'finance',
                '9': 'graphing'
            };

            if (moduleMap[key]) {
                e.preventDefault();
                switchModule(moduleMap[key]);
            }
        }
    });
}

// Setup touch and gesture handling for mobile devices
function setupTouchHandling() {
    // Add touch feedback for calculator buttons
    const calcButtons = document.querySelectorAll('.calc-btn');
    calcButtons.forEach(button => {
        button.addEventListener('touchstart', function(e) {
            this.classList.add('active');
        });
        
        button.addEventListener('touchend', function(e) {
            this.classList.remove('active');
            // Small delay to ensure visual feedback
            setTimeout(() => {
                this.classList.remove('active');
            }, 150);
        });
    });
    
    // Add touch feedback for navigation
    const navItems = document.querySelectorAll('.nav-links li');
    navItems.forEach(item => {
        item.addEventListener('touchstart', function(e) {
            this.style.transform = 'scale(0.95)';
        });
        
        item.addEventListener('touchend', function(e) {
            this.style.transform = 'scale(1)';
        });
    });
    
    // Prevent default touch behaviors that might interfere
    document.addEventListener('touchstart', function(event) {
        if (event.touches.length > 1) {
            event.preventDefault(); // Prevent multi-touch gestures
        }
    }, { passive: false });
    
    // Handle double-tap zoom prevention
    let lastTouchEnd = 0;
    document.addEventListener('touchend', function(event) {
        const now = (new Date()).getTime();
        if (now - lastTouchEnd <= 300) {
            event.preventDefault();
        }
        lastTouchEnd = now;
    }, { passive: false });
}

// Setup viewport handling for responsive design
function setupViewportHandling() {
    // Handle viewport changes (e.g., orientation changes)
    window.addEventListener('resize', function() {
        // Update layout after viewport changes
        setTimeout(() => {
            // Re-adjust any layout issues after resize
            const currentSection = document.querySelector('.main-content .active');
            if (currentSection) {
                currentSection.style.display = 'block';
            }
        }, 100);
    });
    
    // Handle orientation change specifically
    window.addEventListener('orientationchange', function() {
        // Small delay to ensure viewport has adjusted
        setTimeout(() => {
            // Force a redraw to fix any layout issues
            document.body.style.display = 'none';
            document.body.offsetHeight; // Trigger reflow
            document.body.style.display = '';
        }, 300);
    });
    
    // Add viewport units fallback for older mobile browsers
    function setVH() {
        const vh = window.innerHeight * 0.01;
        document.documentElement.style.setProperty('--vh', `${vh}px`);
    }
    
    setVH();
    window.addEventListener('resize', setVH);
    window.addEventListener('orientationchange', setVH);
}
