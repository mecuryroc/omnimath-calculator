/**
 * Bug Report Module - OmniMath
 * Allows users to submit bug reports and feature requests
 */

(function () {
    'use strict';

    const API_URL = '/api/feedback';

    // Bug report categories
    const categories = [
        { id: 'bug', label: '🐛 Bug Report', description: 'Something is not working correctly' },
        { id: 'calculation', label: '🔢 Calculation Error', description: 'Math result is incorrect' },
        { id: 'ui', label: '🎨 UI Issue', description: 'Visual or layout problem' },
        { id: 'feature', label: '✨ Feature Request', description: 'Suggest a new feature' },
        { id: 'feedback', label: '💬 Feedback', description: 'Share your thoughts and suggestions' },
        { id: 'other', label: '📋 Other', description: 'General feedback' }
    ];

    // Initialize the bug report module
    function init() {
        // Create floating bug report button
        createFloatingButton();

        // Create modal
        createReportModal();

        console.log('%c🐛 Bug Report Module Loaded', 'color: #f59e0b; font-size: 12px');
    }

    // Create floating report button
    function createFloatingButton() {
        // Bug Report Button
        const bugButton = document.createElement('button');
        bugButton.id = 'bug-report-btn';
        bugButton.className = 'bug-report-floating-btn';
        bugButton.innerHTML = '🐛';
        bugButton.title = 'Report a Bug';
        bugButton.onclick = () => openModal();
        document.body.appendChild(bugButton);

        // Feedback Button (above bug report)
        const feedbackButton = document.createElement('button');
        feedbackButton.id = 'feedback-btn';
        feedbackButton.className = 'feedback-floating-btn';
        feedbackButton.innerHTML = '💬';
        feedbackButton.title = 'Send Feedback';
        feedbackButton.onclick = () => openModal('feedback');
        document.body.appendChild(feedbackButton);
    }

    // Create the report modal
    function createReportModal() {
        const modal = document.createElement('div');
        modal.id = 'bug-report-modal';
        modal.className = 'bug-report-modal';
        modal.innerHTML = `
            <div class="bug-report-overlay" onclick="window.BugReport.close()"></div>
            <div class="bug-report-container glass-panel">
                <div class="bug-report-header">
                    <h3>📝 Submit Feedback</h3>
                    <button class="bug-report-close" onclick="window.BugReport.close()">✕</button>
                </div>
                
                <div class="bug-report-body">
                    <!-- Category Selection -->
                    <div class="bug-report-section">
                        <label class="section-label">Category</label>
                        <div class="category-grid" id="bug-category-grid">
                            ${categories.map(cat => `
                                <button class="category-btn" data-category="${cat.id}" title="${cat.description}">
                                    <span class="cat-icon">${cat.label.split(' ')[0]}</span>
                                    <span class="cat-label">${cat.label.split(' ').slice(1).join(' ')}</span>
                                </button>
                            `).join('')}
                        </div>
                    </div>

                    <!-- Title -->
                    <div class="bug-report-section">
                        <label class="section-label" for="bug-title">Title</label>
                        <input type="text" id="bug-title" placeholder="Brief description of the issue" maxlength="100">
                    </div>

                    <!-- Description -->
                    <div class="bug-report-section">
                        <label class="section-label" for="bug-description">Description</label>
                        <textarea id="bug-description" placeholder="Please describe what happened, what you expected, and steps to reproduce..." rows="4"></textarea>
                    </div>

                    <!-- Module Selection -->
                    <div class="bug-report-section">
                        <label class="section-label" for="bug-module">Related Module</label>
                        <select id="bug-module">
                            <option value="">Select a module (optional)</option>
                            <option value="calculator">Scientific Calculator</option>
                            <option value="algebra">Algebra</option>
                            <option value="geometry">Geometry</option>
                            <option value="calculus">Calculus</option>
                            <option value="statistics">Statistics</option>
                            <option value="matrix">Matrix</option>
                            <option value="converter">Unit Converter</option>
                            <option value="finance">Finance</option>
                            <option value="graphing">Graphing</option>
                            <option value="other">Other/General</option>
                        </select>
                    </div>

                    <!-- Priority -->
                    <div class="bug-report-section">
                        <label class="section-label">Priority</label>
                        <div class="priority-selector">
                            <button class="priority-btn" data-priority="low">Low</button>
                            <button class="priority-btn selected" data-priority="medium">Medium</button>
                            <button class="priority-btn" data-priority="high">High</button>
                            <button class="priority-btn" data-priority="critical">Critical</button>
                        </div>
                    </div>

                    <!-- System Info Toggle -->
                    <div class="bug-report-section">
                        <label class="checkbox-label">
                            <input type="checkbox" id="include-system-info" checked>
                            <span>Include system information (helps diagnose bugs)</span>
                        </label>
                    </div>
                </div>

                <div class="bug-report-footer">
                    <button class="btn-secondary" onclick="window.BugReport.viewReports()">📋 View Reports</button>
                    <button class="btn-primary" onclick="window.BugReport.submit()">🚀 Submit Report</button>
                </div>
            </div>

            <!-- Success Message -->
            <div class="bug-report-success" id="bug-report-success">
                <div class="success-content">
                    <div class="success-icon">✅</div>
                    <h4>Thank You!</h4>
                    <p>Your feedback has been saved locally.</p>
                    <button class="btn-primary" onclick="window.BugReport.close()">Close</button>
                </div>
            </div>

            <!-- Reports View -->
            <div class="bug-report-view" id="bug-reports-view">
                <div class="reports-container glass-panel">
                    <div class="bug-report-header">
                        <h3>📋 Submitted Reports</h3>
                        <button class="bug-report-close" onclick="window.BugReport.closeReportsView()">✕</button>
                    </div>
                    <div class="reports-stats" id="reports-stats" style="display: none; margin-bottom: 20px; padding: 15px; background: rgba(0,0,0,0.1); border-radius: 10px;">
                        <div class="stats-grid">
                            <div class="stat-item">
                                <div class="stat-value" id="total-reports">0</div>
                                <div class="stat-label">Total Reports</div>
                            </div>
                            <div class="stat-item">
                                <div class="stat-value" id="pending-reports">0</div>
                                <div class="stat-label">Pending</div>
                            </div>
                            <div class="stat-item">
                                <div class="stat-value" id="resolved-reports">0</div>
                                <div class="stat-label">Resolved</div>
                            </div>
                            <div class="stat-item">
                                <div class="stat-value" id="bugs-reports">0</div>
                                <div class="stat-label">Bugs</div>
                            </div>
                        </div>
                    </div>
                    <div class="reports-list" id="reports-list"></div>
                    <div class="reports-footer">
                        <button class="btn-secondary" onclick="window.BugReport.showStats()">📊 View Stats</button>
                        <button class="btn-secondary" onclick="window.BugReport.exportReports()">📤 Export All</button>
                        <button class="btn-danger" onclick="window.BugReport.clearReports()">🗑️ Clear All</button>
                    </div>
                </div>
            </div>

            <!-- Statistics View -->
            <div class="bug-report-stats-view" id="bug-stats-view">
                <div class="reports-container glass-panel">
                    <div class="bug-report-header">
                        <h3>📊 Report Statistics</h3>
                        <button class="bug-report-close" onclick="window.BugReport.closeStatsView()">✕</button>
                    </div>
                    <div class="stats-overview" id="stats-overview">
                        <!-- Stats will be loaded here -->
                    </div>
                </div>
            </div>
        `;

        document.body.appendChild(modal);

        // Add event listeners
        setupEventListeners();
    }

    // Setup event listeners
    function setupEventListeners() {
        // Category buttons
        document.querySelectorAll('.category-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.category-btn').forEach(b => b.classList.remove('selected'));
                btn.classList.add('selected');
            });
        });

        // Priority buttons
        document.querySelectorAll('.priority-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.priority-btn').forEach(b => b.classList.remove('selected'));
                btn.classList.add('selected');
            });
        });

        // Keyboard shortcut (Ctrl+Shift+B)
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey && e.shiftKey && e.key === 'B') {
                e.preventDefault();
                openModal();
            }
        });
    }

    // Open the modal
    function openModal(mode = 'bug') {
        const modal = document.getElementById('bug-report-modal');
        modal.style.display = 'flex';
        document.body.style.overflow = 'hidden';

        // Reset form
        resetForm();

        // Pre-select category based on mode
        if (mode === 'feedback') {
            const feedbackBtn = document.querySelector('.category-btn[data-category="feedback"]');
            if (feedbackBtn) feedbackBtn.classList.add('selected');
        }

        // Auto-select current module
        const activeModule = document.querySelector('.nav-links li.active');
        if (activeModule) {
            const moduleId = activeModule.dataset.module;
            document.getElementById('bug-module').value = moduleId;
        }
    }

    // Close the modal
    function closeModal() {
        const modal = document.getElementById('bug-report-modal');
        modal.style.display = 'none';
        document.body.style.overflow = '';

        // Hide success and reports view
        document.getElementById('bug-report-success').style.display = 'none';
        document.getElementById('bug-reports-view').style.display = 'none';
    }

    // Reset the form
    function resetForm() {
        document.getElementById('bug-title').value = '';
        document.getElementById('bug-description').value = '';
        document.getElementById('bug-module').value = '';
        document.getElementById('include-system-info').checked = true;

        // Reset category selection
        document.querySelectorAll('.category-btn').forEach(b => b.classList.remove('selected'));

        // Reset priority to medium
        document.querySelectorAll('.priority-btn').forEach(b => b.classList.remove('selected'));
        document.querySelector('.priority-btn[data-priority="medium"]').classList.add('selected');
    }

    // Get system information
    function getSystemInfo() {
        return {
            userAgent: navigator.userAgent,
            platform: navigator.platform,
            language: navigator.language,
            screenSize: `${screen.width}x${screen.height}`,
            windowSize: `${window.innerWidth}x${window.innerHeight}`,
            colorDepth: screen.colorDepth,
            timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
            online: navigator.onLine,
            timestamp: new Date().toISOString()
        };
    }



    // Submit the report
    async function submitReport() {
        const category = document.querySelector('.category-btn.selected')?.dataset.category;
        const title = document.getElementById('bug-title').value.trim();
        const description = document.getElementById('bug-description').value.trim();
        const module = document.getElementById('bug-module').value;
        const priority = document.querySelector('.priority-btn.selected')?.dataset.priority || 'medium';
        const includeSystemInfo = document.getElementById('include-system-info').checked;

        // Validation
        if (!category) {
            showError('Please select a category');
            return;
        }
        if (!title) {
            showError('Please enter a title');
            return;
        }
        if (!description) {
            showError('Please enter a description');
            return;
        }

        // Create report object
        const report = {
            id: generateId(),
            category,
            title,
            description,
            module,
            priority,
            systemInfo: includeSystemInfo ? getSystemInfo() : null,
            createdAt: new Date().toISOString(),
            status: 'pending'
        };

        try {
            const response = await fetch(API_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(report)
            });

            if (!response.ok) throw new Error('Failed to submit report');

            // Show success message
            document.querySelector('.bug-report-container').style.display = 'none';
            document.getElementById('bug-report-success').style.display = 'flex';

            console.log('%c📝 Bug Report Submitted:', 'color: #10b981; font-size: 12px', report);
        } catch (error) {
            console.error('Error submitting report:', error);
            showError('Failed to submit report. Please try again.');
        }
    }



    // Generate unique ID
    function generateId() {
        return 'BR-' + Date.now().toString(36).toUpperCase() + '-' + Math.random().toString(36).substr(2, 4).toUpperCase();
    }



    // Get all reports from API
    async function getReports() {
        try {
            const response = await fetch(API_URL);
            if (!response.ok) throw new Error('Failed to fetch reports');
            return await response.json();
        } catch (error) {
            console.error('Error fetching reports:', error);
            showError('Failed to load reports');
            return [];
        }
    }

    // Show error message
    function showError(message) {
        // Create toast notification
        const toast = document.createElement('div');
        toast.className = 'bug-report-toast error';
        toast.innerHTML = `⚠️ ${message}`;
        document.body.appendChild(toast);

        setTimeout(() => toast.remove(), 3000);
    }

    // View submitted reports
    async function viewReports() {
        const reports = await getReports();
        const stats = await getReportStats();
        const listContainer = document.getElementById('reports-list');

        // Update statistics display if stats are available
        if (stats) {
            document.getElementById('total-reports').textContent = stats.total || 0;
            document.getElementById('pending-reports').textContent = stats.byStatus.pending || 0;
            document.getElementById('resolved-reports').textContent = stats.byStatus.resolved || 0;
            document.getElementById('bugs-reports').textContent = stats.byCategory.bug || 0;
            document.getElementById('reports-stats').style.display = 'block';
        } else {
            document.getElementById('reports-stats').style.display = 'none';
        }

        if (reports.length === 0) {
            listContainer.innerHTML = `
                <div class="no-reports">
                    <span class="no-reports-icon">📭</span>
                    <p>No reports submitted yet</p>
                </div>
            `;
        } else {
            listContainer.innerHTML = reports.map(report => `
                <div class="report-item" data-id="${report.id}">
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
                        <select class="status-select" onchange="window.BugReport.updateReportStatus('${report.id}', this.value)" title="Update status">
                            <option value="pending" ${report.status === 'pending' ? 'selected' : ''}>Pending</option>
                            <option value="in-progress" ${report.status === 'in-progress' ? 'selected' : ''}>In Progress</option>
                            <option value="resolved" ${report.status === 'resolved' ? 'selected' : ''}>Resolved</option>
                            <option value="closed" ${report.status === 'closed' ? 'selected' : ''}>Closed</option>
                        </select>
                        <button class="delete-report-btn" onclick="window.BugReport.deleteReport('${report.id}')">🗑️</button>
                    </div>
                </div>
            `).join('');
        }

        document.querySelector('.bug-report-container').style.display = 'none';
        document.getElementById('bug-stats-view').style.display = 'none';
        document.getElementById('bug-reports-view').style.display = 'flex';
    }

    // Show statistics view
    async function showStats() {
        const stats = await getReportStats();
        const statsContainer = document.getElementById('stats-overview');

        if (!stats) {
            statsContainer.innerHTML = '<p>Failed to load statistics</p>';
            return;
        }

        // Create statistics display
        let statsHtml = `
            <div class="stats-section">
                <h4>📊 Overview</h4>
                <div class="stats-grid">
                    <div class="stat-card">
                        <div class="stat-number">${stats.total}</div>
                        <div class="stat-label">Total Reports</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-number">${stats.byStatus.pending || 0}</div>
                        <div class="stat-label">Pending</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-number">${stats.byStatus['in-progress'] || 0}</div>
                        <div class="stat-label">In Progress</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-number">${stats.byStatus.resolved || 0}</div>
                        <div class="stat-label">Resolved</div>
                    </div>
                </div>
            </div>
        `;

        // By Category
        statsHtml += `
            <div class="stats-section">
                <h4>🏷️ By Category</h4>
                <div class="stats-list">
        `;
        for (const [category, count] of Object.entries(stats.byCategory)) {
            statsHtml += `<div class="stat-item-row"><span class="stat-label">${category}</span><span class="stat-value">${count}</span></div>`;
        }
        statsHtml += `</div></div>`;

        // By Module
        statsHtml += `
            <div class="stats-section">
                <h4>🧩 By Module</h4>
                <div class="stats-list">
        `;
        for (const [module, count] of Object.entries(stats.byModule)) {
            statsHtml += `<div class="stat-item-row"><span class="stat-label">${module}</span><span class="stat-value">${count}</span></div>`;
        }
        statsHtml += `</div></div>`;

        // By Priority
        statsHtml += `
            <div class="stats-section">
                <h4>🔥 By Priority</h4>
                <div class="stats-list">
        `;
        for (const [priority, count] of Object.entries(stats.byPriority)) {
            statsHtml += `<div class="stat-item-row"><span class="stat-label">${priority}</span><span class="stat-value">${count}</span></div>`;
        }
        statsHtml += `</div></div>`;

        // By Month
        statsHtml += `
            <div class="stats-section">
                <h4>📅 By Month</h4>
                <div class="stats-list">
        `;
        for (const [month, count] of Object.entries(stats.byMonth)) {
            statsHtml += `<div class="stat-item-row"><span class="stat-label">${month}</span><span class="stat-value">${count}</span></div>`;
        }
        statsHtml += `</div></div>`;

        statsContainer.innerHTML = statsHtml;

        document.querySelector('.bug-report-container').style.display = 'none';
        document.getElementById('bug-reports-view').style.display = 'none';
        document.getElementById('bug-stats-view').style.display = 'flex';
    }

    // Close reports view
    function closeReportsView() {
        document.getElementById('bug-reports-view').style.display = 'none';
        document.querySelector('.bug-report-container').style.display = 'block';
    }

    // Close stats view
    function closeStatsView() {
        document.getElementById('bug-stats-view').style.display = 'none';
        document.querySelector('.bug-report-container').style.display = 'block';
    }

    // Delete a single report
    function deleteReport(id) {
        // Not currently supported in API for individual deletion
        alert('Deletion is not supported in the public feedback box.');
    }

    // Update report status
    async function updateReportStatus(id, status) {
        try {
            const response = await fetch(`${API_URL}/${id}`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ status: status, updatedAt: new Date().toISOString() })
            });

            if (!response.ok) throw new Error('Failed to update report status');
            
            const result = await response.json();
            console.log('Report status updated:', result);
            
            // Refresh the reports view
            viewReports();
            
            return result;
        } catch (error) {
            console.error('Error updating report status:', error);
            showError('Failed to update report status');
        }
    }

    // Get report statistics
    async function getReportStats() {
        try {
            const response = await fetch(`${API_URL}/stats`);
            if (!response.ok) throw new Error('Failed to fetch statistics');
            return await response.json();
        } catch (error) {
            console.error('Error fetching statistics:', error);
            return null;
        }
    }
    // Clear all reports
    async function clearReports() {
        if (!confirm('Delete ALL public reports? This cannot be undone.')) return;

        try {
            const response = await fetch(API_URL, { method: 'DELETE' });
            if (response.ok) {
                viewReports();
            } else {
                showError('Failed to clear reports');
            }
        } catch (e) {
            showError('Error clearing reports');
        }
    }

    // Export reports as JSON
    function exportReports() {
        const reports = getReports();
        if (reports.length === 0) {
            showError('No reports to export');
            return;
        }

        const dataStr = JSON.stringify(reports, null, 2);
        const blob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(blob);

        const a = document.createElement('a');
        a.href = url;
        a.download = `omnimath-bug-reports-${new Date().toISOString().split('T')[0]}.json`;
        a.click();

        URL.revokeObjectURL(url);
    }

    // Helper functions
    function getCategoryEmoji(category) {
        const cat = categories.find(c => c.id === category);
        return cat ? cat.label.split(' ')[0] : '📋';
    }

    function formatDate(dateStr) {
        const date = new Date(dateStr);
        return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }

    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // Open directly to feedback board
    function openFeedbackBoard() {
        openModal();
        viewReports();
    }

    // Expose functions globally
    window.BugReport = {
        open: openModal,
        openBoard: openFeedbackBoard,
        close: closeModal,
        submit: submitReport,
        viewReports,
        closeReportsView,
        deleteReport,
        clearReports,
        exportReports,
        getReports
    };

    // Initialize when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
