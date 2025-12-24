/**
 * Statistics Module
 */

const viewId = 'statistics-view';
const container = document.getElementById(viewId);

function init() {
    container.innerHTML = `
        <div class="stats-wrapper glass-panel">
            <h3>Statistics Analysis</h3>
            
            <div class="input-group">
                <label>Data Set (comma separated)</label>
                <textarea id="stats-input" rows="4" placeholder="e.g. 1, 2, 3, 4, 5"></textarea>
            </div>

            <button id="stats-calc-btn" class="action-btn">Analyze</button>

            <div id="stats-results" class="stats-results">
                <!-- Results -->
            </div>
        </div>
    `;

    attachEventListeners();
}

function attachEventListeners() {
    const btn = document.getElementById('stats-calc-btn');
    const input = document.getElementById('stats-input');
    const resultsContainer = document.getElementById('stats-results');

    btn.addEventListener('click', () => {
        const rawInput = input.value;
        if (!rawInput) return;

        try {
            // Parse input
            const data = rawInput.split(',')
                .map(x => parseFloat(x.trim()))
                .filter(x => !isNaN(x));

            if (data.length === 0) throw new Error('No valid numbers found');

            const results = {
                'Count': math.count(data),
                'Mean': math.mean(data),
                'Median': math.median(data),
                'Mode': math.mode(data),
                'Std Dev': math.std(data),
                'Variance': math.variance(data),
                'Min': math.min(data),
                'Max': math.max(data)
            };

            resultsContainer.innerHTML = Object.entries(results).map(([key, val]) => `
                <div class="stat-item">
                    <span class="stat-label">${key}</span>
                    <span class="stat-value">${Array.isArray(val) ? val.join(', ') : val.toFixed(4)}</span>
                </div>
            `).join('');

        } catch (error) {
            resultsContainer.innerHTML = `<div class="error-result">Error: ${error.message}</div>`;
        }
    });
}

init();
