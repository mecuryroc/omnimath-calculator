const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const FEEDBACK_FILE = path.join(__dirname, 'feedback.json');
const REPORTS_DIR = path.join(__dirname, 'reports');

// Create reports directory if it doesn't exist
if (!fs.existsSync(REPORTS_DIR)) {
    fs.mkdirSync(REPORTS_DIR, { recursive: true });
}

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static(__dirname)); // Serve static files from root

// Ensure feedback file exists
if (!fs.existsSync(FEEDBACK_FILE)) {
    fs.writeFileSync(FEEDBACK_FILE, '[]', 'utf8');
}

// API Routes

// Get all feedback
app.get('/api/feedback', (req, res) => {
    try {
        const data = fs.readFileSync(FEEDBACK_FILE, 'utf8');
        const feedback = JSON.parse(data);
        res.json(feedback);
    } catch (error) {
        console.error('Error reading feedback:', error);
        res.status(500).json({ error: 'Failed to read feedback' });
    }
});

// Get feedback by category
app.get('/api/feedback/:category', (req, res) => {
    try {
        const data = fs.readFileSync(FEEDBACK_FILE, 'utf8');
        const feedback = JSON.parse(data);
        const category = req.params.category;
        const filteredFeedback = feedback.filter(item => item.category === category);
        res.json(filteredFeedback);
    } catch (error) {
        console.error('Error reading feedback by category:', error);
        res.status(500).json({ error: 'Failed to read feedback' });
    }
});

// Get feedback by module
app.get('/api/feedback/module/:module', (req, res) => {
    try {
        const data = fs.readFileSync(FEEDBACK_FILE, 'utf8');
        const feedback = JSON.parse(data);
        const module = req.params.module;
        const filteredFeedback = feedback.filter(item => item.module === module);
        res.json(filteredFeedback);
    } catch (error) {
        console.error('Error reading feedback by module:', error);
        res.status(500).json({ error: 'Failed to read feedback' });
    }
});

// Submit new feedback
app.post('/api/feedback', (req, res) => {
    try {
        const newReport = req.body;

        // Basic validation
        if (!newReport.title || !newReport.description) {
            return res.status(400).json({ error: 'Missing required fields' });
        }

        // Add server-side timestamp if missing
        if (!newReport.createdAt) {
            newReport.createdAt = new Date().toISOString();
        }

        // Generate unique ID if not provided
        if (!newReport.id) {
            newReport.id = generateReportId();
        }

        // Initial status
        newReport.status = newReport.status || 'pending';
        newReport.resolved = newReport.resolved || false;
        newReport.responses = newReport.responses || [];

        // Read existing
        let feedback = [];
        try {
            const data = fs.readFileSync(FEEDBACK_FILE, 'utf8');
            feedback = JSON.parse(data);
        } catch (e) {
            // If file is empty or invalid, start fresh
            feedback = [];
        }

        // Add new report
        feedback.push(newReport);

        // Save
        fs.writeFileSync(FEEDBACK_FILE, JSON.stringify(feedback, null, 2), 'utf8');

        // Create individual report file for easy access
        const reportFilePath = path.join(REPORTS_DIR, `${newReport.id}.json`);
        fs.writeFileSync(reportFilePath, JSON.stringify(newReport, null, 2));

        console.log(`[New Feedback] ${newReport.id} - ${newReport.title} (${newReport.category}) from ${newReport.module || 'unknown module'}`);
        res.status(201).json({ success: true, message: 'Feedback saved', report: newReport });

    } catch (error) {
        console.error('Error saving feedback:', error);
        res.status(500).json({ error: 'Failed to save feedback' });
    }
});

// Update feedback status
app.patch('/api/feedback/:id', (req, res) => {
    try {
        const reportId = req.params.id;
        const updates = req.body;

        let feedback = [];
        try {
            const data = fs.readFileSync(FEEDBACK_FILE, 'utf8');
            feedback = JSON.parse(data);
        } catch (e) {
            return res.status(500).json({ error: 'Failed to read feedback' });
        }

        const reportIndex = feedback.findIndex(item => item.id === reportId);
        if (reportIndex === -1) {
            return res.status(404).json({ error: 'Report not found' });
        }

        // Update the report
        Object.assign(feedback[reportIndex], updates);
        feedback[reportIndex].updatedAt = new Date().toISOString();

        // Save updated feedback
        fs.writeFileSync(FEEDBACK_FILE, JSON.stringify(feedback, null, 2), 'utf8');

        // Also update the individual report file
        const reportFilePath = path.join(REPORTS_DIR, `${reportId}.json`);
        fs.writeFileSync(reportFilePath, JSON.stringify(feedback[reportIndex], null, 2));

        res.json({ success: true, message: 'Report updated', report: feedback[reportIndex] });
    } catch (error) {
        console.error('Error updating feedback:', error);
        res.status(500).json({ error: 'Failed to update feedback' });
    }
});

// Get a specific report by ID
app.get('/api/feedback/:id', (req, res) => {
    try {
        const reportId = req.params.id;
        
        let feedback = [];
        try {
            const data = fs.readFileSync(FEEDBACK_FILE, 'utf8');
            feedback = JSON.parse(data);
        } catch (e) {
            return res.status(500).json({ error: 'Failed to read feedback' });
        }

        const report = feedback.find(item => item.id === reportId);
        if (!report) {
            return res.status(404).json({ error: 'Report not found' });
        }

        res.json(report);
    } catch (error) {
        console.error('Error getting specific feedback:', error);
        res.status(500).json({ error: 'Failed to get feedback' });
    }
});

// Clear feedback (Optional, for admin or dev panel usage)
app.delete('/api/feedback', (req, res) => {
    // In a real app, you'd want auth here
    try {
        fs.writeFileSync(FEEDBACK_FILE, '[]', 'utf8');
        
        // Clear individual report files as well
        const files = fs.readdirSync(REPORTS_DIR);
        for (const file of files) {
            if (file.endsWith('.json')) {
                fs.unlinkSync(path.join(REPORTS_DIR, file));
            }
        }
        
        res.json({ success: true, message: 'All feedback cleared' });
    } catch (error) {
        res.status(500).json({ error: 'Failed to clear feedback' });
    }
});

// Get report statistics
app.get('/api/feedback/stats', (req, res) => {
    try {
        const data = fs.readFileSync(FEEDBACK_FILE, 'utf8');
        const feedback = JSON.parse(data);
        
        const stats = {
            total: feedback.length,
            byCategory: {},
            byModule: {},
            byPriority: {},
            byStatus: {},
            byMonth: {}
        };
        
        feedback.forEach(item => {
            // Count by category
            stats.byCategory[item.category] = (stats.byCategory[item.category] || 0) + 1;
            
            // Count by module
            if (item.module) {
                stats.byModule[item.module] = (stats.byModule[item.module] || 0) + 1;
            }
            
            // Count by priority
            stats.byPriority[item.priority] = (stats.byPriority[item.priority] || 0) + 1;
            
            // Count by status
            stats.byStatus[item.status] = (stats.byStatus[item.status] || 0) + 1;
            
            // Count by month
            const month = new Date(item.createdAt).toISOString().slice(0, 7); // YYYY-MM
            stats.byMonth[month] = (stats.byMonth[month] || 0) + 1;
        });
        
        res.json(stats);
    } catch (error) {
        console.error('Error getting feedback stats:', error);
        res.status(500).json({ error: 'Failed to get feedback stats' });
    }
});

// Server control endpoints

// Get server status
app.get('/api/server/status', (req, res) => {
    try {
        const uptime = process.uptime();
        const memoryUsage = process.memoryUsage();
        const cpuUsage = process.cpuUsage ? process.cpuUsage() : null;
        
        res.json({
            status: 'running',
            uptime: Math.floor(uptime),
            timestamp: new Date().toISOString(),
            memoryUsage: memoryUsage,
            cpuUsage: cpuUsage,
            port: PORT,
            nodeVersion: process.version,
            platform: process.platform
        });
    } catch (error) {
        console.error('Error getting server status:', error);
        res.status(500).json({ error: 'Failed to get server status' });
    }
});

// Get app settings
app.get('/api/settings', (req, res) => {
    try {
        // Read settings from a settings file or return defaults
        const settingsFile = path.join(__dirname, 'settings.json');
        let settings = {};
        
        if (fs.existsSync(settingsFile)) {
            settings = JSON.parse(fs.readFileSync(settingsFile, 'utf8'));
        } else {
            // Default settings
            settings = {
                theme: 'dark',
                accentColor: '#3b82f6',
                animations: true,
                autoSave: true,
                debugMode: false,
                version: '2.1.0',
                lastUpdated: new Date().toISOString()
            };
            
            // Save default settings
            fs.writeFileSync(settingsFile, JSON.stringify(settings, null, 2));
        }
        
        res.json(settings);
    } catch (error) {
        console.error('Error getting settings:', error);
        res.status(500).json({ error: 'Failed to get settings' });
    }
});

// Update app settings
app.post('/api/settings', (req, res) => {
    try {
        const newSettings = req.body;
        
        // Validate settings
        const allowedSettings = ['theme', 'accentColor', 'animations', 'autoSave', 'debugMode'];
        
        for (const key in newSettings) {
            if (!allowedSettings.includes(key)) {
                return res.status(400).json({ error: `Invalid setting: ${key}` });
            }
        }
        
        // Save settings
        const settingsFile = path.join(__dirname, 'settings.json');
        fs.writeFileSync(settingsFile, JSON.stringify(newSettings, null, 2));
        
        res.json({ success: true, settings: newSettings });
    } catch (error) {
        console.error('Error updating settings:', error);
        res.status(500).json({ error: 'Failed to update settings' });
    }
});

// Get app statistics
app.get('/api/app/stats', (req, res) => {
    try {
        // Get feedback stats
        const feedbackData = fs.readFileSync(FEEDBACK_FILE, 'utf8');
        const feedback = JSON.parse(feedbackData);
        
        // Calculate various statistics
        const stats = {
            feedbackCount: feedback.length,
            activeUsers: Math.floor(Math.random() * 100), // Placeholder - in a real app, track actual active users
            sessions: Math.floor(Math.random() * 1000), // Placeholder
            uptime: Math.floor(process.uptime()),
            version: '2.1.0',
            modulesUsed: Object.keys(stats.byModule || {}).length,
            dailyActiveUsers: Math.floor(Math.random() * 50),
            weeklyActiveUsers: Math.floor(Math.random() * 200),
            monthlyActiveUsers: Math.floor(Math.random() * 500)
        };
        
        res.json(stats);
    } catch (error) {
        console.error('Error getting app stats:', error);
        res.status(500).json({ error: 'Failed to get app stats' });
    }
});

// Get system logs
app.get('/api/logs', (req, res) => {
    try {
        // In a real app, this would read from a log file
        // For now, we'll return mock log data
        const logs = [
            { timestamp: new Date(Date.now() - 300000).toISOString(), level: 'INFO', message: 'Server started' },
            { timestamp: new Date(Date.now() - 240000).toISOString(), level: 'INFO', message: 'User connected' },
            { timestamp: new Date(Date.now() - 180000).toISOString(), level: 'INFO', message: 'Feedback received' },
            { timestamp: new Date(Date.now() - 120000).toISOString(), level: 'WARN', message: 'High memory usage detected' },
            { timestamp: new Date(Date.now() - 60000).toISOString(), level: 'INFO', message: 'Settings updated' }
        ];
        
        res.json(logs);
    } catch (error) {
        console.error('Error getting logs:', error);
        res.status(500).json({ error: 'Failed to get logs' });
    }
});

// Clear system logs
app.delete('/api/logs', (req, res) => {
    try {
        // In a real app, this would clear the log file
        // For now, we'll just return success
        console.log('Logs cleared');
        res.json({ success: true, message: 'Logs cleared' });
    } catch (error) {
        console.error('Error clearing logs:', error);
        res.status(500).json({ error: 'Failed to clear logs' });
    }
});

// Restart server (dev only - in production this would require authentication)
app.post('/api/server/restart', (req, res) => {
    try {
        console.log('Server restart requested');
        res.json({ success: true, message: 'Server restart initiated' });
        
        // Actually restart the server after a delay
        setTimeout(() => {
            process.exit(0);
        }, 2000);
    } catch (error) {
        console.error('Error restarting server:', error);
        res.status(500).json({ error: 'Failed to restart server' });
    }
});

// Backup data
app.post('/api/backup', (req, res) => {
    try {
        const backupDir = path.join(__dirname, 'backups');
        if (!fs.existsSync(backupDir)) {
            fs.mkdirSync(backupDir, { recursive: true });
        }
        
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const backupFile = path.join(backupDir, `backup-${timestamp}.json`);
        
        // Create backup of feedback data
        const feedbackData = fs.readFileSync(FEEDBACK_FILE, 'utf8');
        const backupData = {
            timestamp: new Date().toISOString(),
            feedback: JSON.parse(feedbackData),
            settings: fs.existsSync(path.join(__dirname, 'settings.json')) ? 
                JSON.parse(fs.readFileSync(path.join(__dirname, 'settings.json'), 'utf8')) : {}
        };
        
        fs.writeFileSync(backupFile, JSON.stringify(backupData, null, 2));
        
        res.json({ success: true, message: 'Backup created', backupFile });
    } catch (error) {
        console.error('Error creating backup:', error);
        res.status(500).json({ error: 'Failed to create backup' });
    }
});

// Get all backups
app.get('/api/backup', (req, res) => {
    try {
        const backupDir = path.join(__dirname, 'backups');
        if (!fs.existsSync(backupDir)) {
            fs.mkdirSync(backupDir, { recursive: true });
        }
        
        const files = fs.readdirSync(backupDir);
        const backups = files
            .filter(file => file.endsWith('.json'))
            .map(file => {
                const filePath = path.join(backupDir, file);
                const stats = fs.statSync(filePath);
                return {
                    name: file,
                    size: stats.size,
                    createdAt: stats.birthtime,
                    filePath: filePath
                };
            });
        
        res.json(backups);
    } catch (error) {
        console.error('Error getting backups:', error);
        res.status(500).json({ error: 'Failed to get backups' });
    }
});

// Restore from backup
app.post('/api/restore', (req, res) => {
    try {
        const { backupFile } = req.body;
        
        if (!backupFile) {
            return res.status(400).json({ error: 'Backup file not specified' });
        }
        
        const backupPath = path.join(__dirname, 'backups', backupFile);
        
        if (!fs.existsSync(backupPath)) {
            return res.status(404).json({ error: 'Backup file not found' });
        }
        
        const backupData = JSON.parse(fs.readFileSync(backupPath, 'utf8'));
        
        // Restore feedback
        fs.writeFileSync(FEEDBACK_FILE, JSON.stringify(backupData.feedback || [], null, 2));
        
        // Restore settings
        if (backupData.settings) {
            fs.writeFileSync(path.join(__dirname, 'settings.json'), JSON.stringify(backupData.settings, null, 2));
        }
        
        res.json({ success: true, message: 'Backup restored successfully' });
    } catch (error) {
        console.error('Error restoring backup:', error);
        res.status(500).json({ error: 'Failed to restore backup' });
    }
});

// Generate unique report ID
function generateReportId() {
    return 'RPT-' + Date.now().toString(36).toUpperCase() + '-' + Math.random().toString(36).substr(2, 4).toUpperCase();
}

// Function to get local IP address
function getLocalIP() {
    const os = require('os');
    const interfaces = os.networkInterfaces();
    
    for (const interfaceName in interfaces) {
        const interface = interfaces[interfaceName];
        for (const iface of interface) {
            if (!iface.internal && iface.family === 'IPv4') {
                return iface.address;
            }
        }
    }
    
    return 'localhost';
}

// Start server
app.listen(PORT, '0.0.0.0', () => {
    const localIP = getLocalIP();
    console.log(`
🚀 OmniMath Server running at:
   - Local: http://localhost:${PORT}
   - Network: http://${localIP}:${PORT}
   
   - Static files served from root
   - Feedback API at /api/feedback
   - Reports stored in /reports directory
   - API endpoints:
     * GET /api/feedback - Get all reports
     * GET /api/feedback/:category - Get reports by category
     * GET /api/feedback/module/:module - Get reports by module
     * GET /api/feedback/:id - Get specific report
     * GET /api/feedback/stats - Get report statistics
     * POST /api/feedback - Submit new report
     * PATCH /api/feedback/:id - Update report status
     * DELETE /api/feedback - Clear all reports
    `);
});
