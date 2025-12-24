/**
 * Secret Developer Panel
 * Activated by typing "3030" in the calculator
 */

// UptimeRobot API Configuration
const UPTIME_ROBOT_CONFIG = {
    apiKey: 'u3208965-9cacb5c49e562b52d9893e58',
    monitorId: '801940789'
};

let devPanelActive = false;
let devPanelElement = null;

// Create the dev panel UI
function createDevPanel() {
    const panel = document.createElement('div');
    panel.id = 'dev-panel';
    panel.className = 'dev-panel';
    panel.innerHTML = `
        <div class="dev-panel-header">
            <h3>🔧 Developer Panel</h3>
            <button id="dev-close-btn" class="icon-btn">✕</button>
        </div>
        
        <div class="dev-panel-content">
            <div class="dev-section">
                <h4>📊 UptimeRobot Stats</h4>
                <div class="status-grid">
                    <div class="status-item">
                        <span class="status-label">Status:</span>
                        <span class="status-value" id="uptime-status">Loading...</span>
                    </div>
                    <div class="status-item">
                        <span class="status-label">Uptime (30d):</span>
                        <span class="status-value" id="uptime-percentage">--</span>
                    </div>
                    <div class="status-item">
                        <span class="status-label">Response Time:</span>
                        <span class="status-value" id="response-time">--</span>
                    </div>
                    <div class="status-item">
                        <span class="status-label">Last Checked:</span>
                        <span class="status-value" id="last-checked">--</span>
                    </div>
                    <div class="status-item">
                        <span class="status-label">Monitored URL:</span>
                        <span class="status-value" id="monitored-url" style="font-size: 0.8em;">--</span>
                    </div>
                </div>
            </div>

            <div class="dev-section">
                <h4>🌐 Network Info</h4>
                <div class="info-grid">
                    <div class="info-item">
                        <span class="info-label">Current URL:</span>
                        <input type="text" readonly value="${window.location.origin}" class="info-input" id="current-url">
                    </div>
                    <div class="info-item">
                        <span class="info-label">Full Path:</span>
                        <input type="text" readonly value="${window.location.href}" class="info-input" id="full-path">
                    </div>
                    <div class="info-item">
                        <span class="info-label">Host:</span>
                        <span class="info-value" id="current-host">${window.location.host}</span>
                    </div>
                    <div class="info-item">
                        <span class="info-label">Protocol:</span>
                        <span class="info-value" id="current-protocol">${window.location.protocol.replace(':', '')}</span>
                    </div>
                </div>
            </div>

            <div class="dev-section">
                <h4>💾 Storage Info</h4>
                <div class="storage-info">
                    <div class="storage-item">
                        <span>History Entries:</span>
                        <span id="history-count">--</span>
                    </div>
                    <div class="storage-item">
                        <span>LocalStorage Used:</span>
                        <span id="storage-used">--</span>
                    </div>
                    <div class="storage-item">
                        <span>Theme:</span>
                        <span id="current-theme">--</span>
                    </div>
                </div>
            </div>

            <div class="dev-section">
                <h4>🛠️ Quick Actions</h4>
                <div class="action-buttons">
                    <button class="dev-btn" id="clear-cache-btn">🗑️ Clear Cache</button>
                    <button class="dev-btn" id="clear-history-btn">📝 Clear History</button>
                    <button class="dev-btn" id="reload-btn">🔄 Reload App</button>
                    <button class="dev-btn" id="export-logs-btn">📥 Export Logs</button>
                </div>
            </div>

            <div class="dev-section">
                <h4>📈 Performance</h4>
                <div class="perf-info">
                    <div class="perf-item">
                        <span>Page Load Time:</span>
                        <span id="load-time">--</span>
                    </div>
                    <div class="perf-item">
                        <span>Memory Usage:</span>
                        <span id="memory-usage">--</span>
                    </div>
                    <div class="perf-item">
                        <span>Active Module:</span>
                        <span id="active-module">--</span>
                    </div>
                </div>
            </div>

            <div class="dev-section">
                <h4>🔍 Debug Console</h4>
                <div class="debug-console" id="debug-console">
                    <div class="console-log">Developer panel activated</div>
                </div>
            </div>
        </div>
    `;

    document.body.appendChild(panel);
    return panel;
}

// Show the dev panel
function showDevPanel() {
    if (!devPanelElement) {
        devPanelElement = createDevPanel();
        attachDevPanelListeners();
    }

    devPanelElement.style.display = 'flex';
    devPanelActive = true;
    updateDevPanelInfo();
    fetchUptimeRobotStats(); // Fetch UptimeRobot stats on panel open

    // Log to console
    console.log('%c🔧 Developer Panel Activated', 'color: #3b82f6; font-size: 16px; font-weight: bold');
    addDebugLog('Panel activated successfully');
}

// Hide the dev panel
function hideDevPanel() {
    if (devPanelElement) {
        devPanelElement.style.display = 'none';
    }
    devPanelActive = false;
}

// Attach event listeners to dev panel buttons
function attachDevPanelListeners() {
    document.getElementById('dev-close-btn').addEventListener('click', hideDevPanel);

    document.getElementById('clear-cache-btn').addEventListener('click', () => {
        if (confirm('Clear all cached data?')) {
            if ('caches' in window) {
                caches.keys().then(names => {
                    names.forEach(name => caches.delete(name));
                });
            }
            addDebugLog('Cache cleared');
            alert('Cache cleared!');
        }
    });

    document.getElementById('clear-history-btn').addEventListener('click', () => {
        if (confirm('Clear calculation history?')) {
            localStorage.removeItem('omnimath_history');
            addDebugLog('History cleared');
            alert('History cleared!');
            updateDevPanelInfo();
        }
    });

    document.getElementById('reload-btn').addEventListener('click', () => {
        addDebugLog('Reloading application...');
        location.reload();
    });

    document.getElementById('export-logs-btn').addEventListener('click', exportDebugLogs);
}

// Fetch UptimeRobot stats
async function fetchUptimeRobotStats() {
    try {
        const formData = new FormData();
        formData.append('api_key', UPTIME_ROBOT_CONFIG.apiKey);
        formData.append('monitors', UPTIME_ROBOT_CONFIG.monitorId);
        formData.append('response_times', '1');
        formData.append('response_times_limit', '1');
        formData.append('custom_uptime_ratios', '30');
        formData.append('format', 'json');

        const response = await fetch('https://api.uptimerobot.com/v2/getMonitors', {
            method: 'POST',
            body: formData
        });

        const data = await response.json();

        if (data.stat === 'ok' && data.monitors && data.monitors.length > 0) {
            const monitor = data.monitors[0];

            // Status mapping
            const statusMap = {
                0: { text: 'Paused ⏸️', color: '#f59e0b' },
                1: { text: 'Not Checked Yet 🔄', color: '#6b7280' },
                2: { text: 'Up ✅', color: '#10b981' },
                8: { text: 'Seems Down ⚠️', color: '#f59e0b' },
                9: { text: 'Down ❌', color: '#ef4444' }
            };

            const status = statusMap[monitor.status] || { text: 'Unknown', color: '#6b7280' };
            const uptimeEl = document.getElementById('uptime-status');
            if (uptimeEl) {
                uptimeEl.textContent = status.text;
                uptimeEl.style.color = status.color;
            }

            // Uptime percentage
            const uptimePercent = document.getElementById('uptime-percentage');
            if (uptimePercent && monitor.custom_uptime_ratio) {
                uptimePercent.textContent = `${parseFloat(monitor.custom_uptime_ratio).toFixed(2)}%`;
            }

            // Response time
            const responseTimeEl = document.getElementById('response-time');
            if (responseTimeEl && monitor.response_times && monitor.response_times.length > 0) {
                responseTimeEl.textContent = `${monitor.response_times[0].value}ms`;
            }

            // Last checked
            const lastCheckedEl = document.getElementById('last-checked');
            if (lastCheckedEl) {
                const lastCheck = new Date().toLocaleTimeString();
                lastCheckedEl.textContent = lastCheck;
            }

            // Monitored URL
            const urlEl = document.getElementById('monitored-url');
            if (urlEl && monitor.url) {
                urlEl.textContent = monitor.url;
            }

            addDebugLog(`UptimeRobot: ${status.text}`);
        }
    } catch (error) {
        console.error('UptimeRobot API error:', error);
        addDebugLog(`UptimeRobot error: ${error.message}`);

        const uptimeEl = document.getElementById('uptime-status');
        if (uptimeEl) {
            uptimeEl.textContent = 'API Error ⚠️';
            uptimeEl.style.color = '#ef4444';
        }
    }
}

// Update dev panel information
function updateDevPanelInfo() {
    if (!devPanelActive) return;

    // Update storage info
    const history = JSON.parse(localStorage.getItem('omnimath_history') || '[]');
    document.getElementById('history-count').textContent = history.length;

    let storageUsed = 0;
    for (let key in localStorage) {
        if (localStorage.hasOwnProperty(key)) {
            storageUsed += localStorage[key].length + key.length;
        }
    }
    document.getElementById('storage-used').textContent = `${(storageUsed / 1024).toFixed(2)} KB`;

    const theme = document.documentElement.getAttribute('data-theme');
    document.getElementById('current-theme').textContent = theme;

    // Update performance info
    if (performance.timing) {
        const loadTime = performance.timing.loadEventEnd - performance.timing.navigationStart;
        document.getElementById('load-time').textContent = `${loadTime}ms`;
    }

    if (performance.memory) {
        const memoryMB = (performance.memory.usedJSHeapSize / 1048576).toFixed(2);
        document.getElementById('memory-usage').textContent = `${memoryMB} MB`;
    } else {
        document.getElementById('memory-usage').textContent = 'N/A';
    }

    // Get active module
    const activeModule = document.querySelector('.nav-links li.active');
    if (activeModule) {
        document.getElementById('active-module').textContent = activeModule.textContent.trim();
    }
}

// Add debug log entry
function addDebugLog(message) {
    const console = document.getElementById('debug-console');
    if (console) {
        const timestamp = new Date().toLocaleTimeString();
        const logEntry = document.createElement('div');
        logEntry.className = 'console-log';
        logEntry.textContent = `[${timestamp}] ${message}`;
        console.appendChild(logEntry);
        console.scrollTop = console.scrollHeight;
    }
}

// Export debug logs
function exportDebugLogs() {
    const logs = Array.from(document.querySelectorAll('.console-log'))
        .map(log => log.textContent)
        .join('\n');

    const blob = new Blob([logs], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `omnimath-debug-${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);

    addDebugLog('Logs exported');
}

// Update info periodically
setInterval(() => {
    if (devPanelActive) {
        updateDevPanelInfo();
    }
}, 1000);

// Refresh UptimeRobot stats every 30 seconds
setInterval(() => {
    if (devPanelActive) {
        fetchUptimeRobotStats();
    }
}, 30000);

// Export for use in calculator
export { showDevPanel, hideDevPanel, addDebugLog };
