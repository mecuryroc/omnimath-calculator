/**
 * Graphing Module - 2D and 3D Function Plotter
 */

const viewId = 'graphing-view';
const container = document.getElementById(viewId);

let currentMode = '2d';
let functions2D = [{ expr: 'sin(x)', color: '#3b82f6', name: 'f₁' }];
let currentExpression3D = 'sin(sqrt(x^2 + y^2))';
let plotDiv = null;

function init() {
    container.innerHTML = `
        <div class="graphing-wrapper">
            <div class="graph-controls glass-panel">
                <div class="control-header">
                    <h3>Function Plotter</h3>
                    <div class="toggle-group">
                        <button class="mode-btn active" data-mode="2d">2D Plot</button>
                        <button class="mode-btn" data-mode="3d">3D Surface</button>
                    </div>
                </div>

                <!-- 2D Controls -->
                <div id="controls-2d" class="mode-controls">
                    <div class="function-list" id="function-list-2d">
                        <!-- Functions will be added here -->
                    </div>
                    <button id="add-function-btn" class="action-btn" style="width: 100%; margin-top: 1rem;">
                        ➕ Add Function
                    </button>
                    
                    <div class="graph-options">
                        <label class="option-label">
                            <input type="checkbox" id="show-grid" checked>
                            <span>Show Grid</span>
                        </label>
                        <label class="option-label">
                            <input type="checkbox" id="show-legend" checked>
                            <span>Show Legend</span>
                        </label>
                    </div>
                </div>

                <!-- 3D Controls -->
                <div id="controls-3d" class="mode-controls" style="display: none;">
                    <div class="input-group">
                        <label>Surface Function z = f(x, y)</label>
                        <input type="text" id="expr-3d" placeholder="e.g. sin(sqrt(x^2 + y^2))" value="sin(sqrt(x^2 + y^2))">
                    </div>
                    
                    <div class="range-controls">
                        <div class="range-group">
                            <label>X Range</label>
                            <div class="range-inputs">
                                <input type="number" id="x-min" value="-5" step="0.5">
                                <span>to</span>
                                <input type="number" id="x-max" value="5" step="0.5">
                            </div>
                        </div>
                        <div class="range-group">
                            <label>Y Range</label>
                            <div class="range-inputs">
                                <input type="number" id="y-min" value="-5" step="0.5">
                                <span>to</span>
                                <input type="number" id="y-max" value="5" step="0.5">
                            </div>
                        </div>
                    </div>

                    <button id="plot-3d-btn" class="action-btn" style="width: 100%; margin-top: 1rem;">
                        📊 Plot Surface
                    </button>
                </div>

                <!-- Toolbar -->
                <div class="graph-toolbar">
                    <button id="zoom-in-btn" class="tool-btn" title="Zoom In">🔍+</button>
                    <button id="zoom-out-btn" class="tool-btn" title="Zoom Out">🔍-</button>
                    <button id="reset-view-btn" class="tool-btn" title="Reset View">🔄</button>
                    <button id="export-png-btn" class="tool-btn" title="Export as PNG">💾 PNG</button>
                    <button id="export-svg-btn" class="tool-btn" title="Export as SVG">💾 SVG</button>
                </div>
            </div>

            <div class="plot-container">
                <div id="plot-area" class="plot-area"></div>
            </div>
        </div>
    `;

    plotDiv = document.getElementById('plot-area');
    attachEventListeners();
    renderFunctionList();
    plot2D();
}

function attachEventListeners() {
    // Mode toggle
    const modeBtns = container.querySelectorAll('.mode-btn');
    modeBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            modeBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentMode = btn.dataset.mode;

            document.getElementById('controls-2d').style.display = currentMode === '2d' ? 'block' : 'none';
            document.getElementById('controls-3d').style.display = currentMode === '3d' ? 'block' : 'none';

            if (currentMode === '2d') {
                plot2D();
            } else {
                plot3D();
            }
        });
    });

    // Add function button
    document.getElementById('add-function-btn').addEventListener('click', () => {
        const colors = ['#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#ef4444'];
        const color = colors[functions2D.length % colors.length];
        functions2D.push({
            expr: 'x^2',
            color: color,
            name: `f₍${functions2D.length + 1}₎`
        });
        renderFunctionList();
        plot2D();
    });

    // 3D plot button
    document.getElementById('plot-3d-btn').addEventListener('click', () => {
        currentExpression3D = document.getElementById('expr-3d').value;
        plot3D();
    });

    // Grid and legend toggles
    document.getElementById('show-grid').addEventListener('change', (e) => {
        if (currentMode === '2d') plot2D();
    });

    document.getElementById('show-legend').addEventListener('change', (e) => {
        if (currentMode === '2d') plot2D();
    });

    // Toolbar buttons
    document.getElementById('zoom-in-btn').addEventListener('click', () => {
        Plotly.relayout(plotDiv, {
            'xaxis.range': zoomAxis(plotDiv.layout.xaxis.range, 0.8),
            'yaxis.range': zoomAxis(plotDiv.layout.yaxis.range, 0.8)
        });
    });

    document.getElementById('zoom-out-btn').addEventListener('click', () => {
        Plotly.relayout(plotDiv, {
            'xaxis.range': zoomAxis(plotDiv.layout.xaxis.range, 1.2),
            'yaxis.range': zoomAxis(plotDiv.layout.yaxis.range, 1.2)
        });
    });

    document.getElementById('reset-view-btn').addEventListener('click', () => {
        if (currentMode === '2d') {
            plot2D();
        } else {
            plot3D();
        }
    });

    document.getElementById('export-png-btn').addEventListener('click', () => {
        Plotly.downloadImage(plotDiv, {
            format: 'png',
            width: 1920,
            height: 1080,
            filename: 'graph'
        });
    });

    document.getElementById('export-svg-btn').addEventListener('click', () => {
        Plotly.downloadImage(plotDiv, {
            format: 'svg',
            width: 1920,
            height: 1080,
            filename: 'graph'
        });
    });
}

function renderFunctionList() {
    const listContainer = document.getElementById('function-list-2d');
    listContainer.innerHTML = functions2D.map((func, index) => `
        <div class="function-item">
            <div class="function-color" style="background: ${func.color};"></div>
            <input type="text" 
                   class="function-input" 
                   data-index="${index}" 
                   value="${func.expr}" 
                   placeholder="e.g. sin(x), x^2, exp(-x)">
            <input type="color" 
                   class="color-picker" 
                   data-index="${index}" 
                   value="${func.color}">
            ${functions2D.length > 1 ? `<button class="remove-btn" data-index="${index}">✕</button>` : ''}
        </div>
    `).join('');

    // Attach listeners to function inputs
    listContainer.querySelectorAll('.function-input').forEach(input => {
        input.addEventListener('input', (e) => {
            const index = parseInt(e.target.dataset.index);
            functions2D[index].expr = e.target.value;
            debounce(() => plot2D(), 500)();
        });
    });

    // Attach listeners to color pickers
    listContainer.querySelectorAll('.color-picker').forEach(picker => {
        picker.addEventListener('change', (e) => {
            const index = parseInt(e.target.dataset.index);
            functions2D[index].color = e.target.value;
            plot2D();
        });
    });

    // Attach listeners to remove buttons
    listContainer.querySelectorAll('.remove-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const index = parseInt(e.target.dataset.index);
            functions2D.splice(index, 1);
            renderFunctionList();
            plot2D();
        });
    });
}

function plot2D() {
    const showGrid = document.getElementById('show-grid').checked;
    const showLegend = document.getElementById('show-legend').checked;

    const traces = [];

    functions2D.forEach((func, index) => {
        try {
            const xValues = [];
            const yValues = [];

            for (let x = -10; x <= 10; x += 0.1) {
                xValues.push(x);
                try {
                    const y = math.evaluate(func.expr, { x: x });
                    yValues.push(y);
                } catch {
                    yValues.push(null);
                }
            }

            traces.push({
                x: xValues,
                y: yValues,
                type: 'scatter',
                mode: 'lines',
                name: func.name,
                line: {
                    color: func.color,
                    width: 3
                }
            });
        } catch (error) {
            console.error(`Error plotting ${func.name}:`, error);
        }
    });

    const textColor = getComputedStyle(document.documentElement).getPropertyValue('--text-main').trim();

    const layout = {
        paper_bgcolor: 'rgba(0,0,0,0)',
        plot_bgcolor: 'rgba(0,0,0,0)',
        font: {
            color: textColor,
            family: 'Outfit, sans-serif',
            size: 12
        },
        xaxis: {
            title: {
                text: 'x',
                font: {
                    color: textColor,
                    size: 14
                }
            },
            tickfont: {
                color: textColor,
                size: 11
            },
            gridcolor: 'rgba(148, 163, 184, 0.2)',
            showgrid: showGrid,
            zeroline: true,
            zerolinecolor: 'rgba(148, 163, 184, 0.4)',
            zerolinewidth: 2,
            color: textColor
        },
        yaxis: {
            title: {
                text: 'y',
                font: {
                    color: textColor,
                    size: 14
                }
            },
            tickfont: {
                color: textColor,
                size: 11
            },
            gridcolor: 'rgba(148, 163, 184, 0.2)',
            showgrid: showGrid,
            zeroline: true,
            zerolinecolor: 'rgba(148, 163, 184, 0.4)',
            zerolinewidth: 2,
            color: textColor
        },
        showlegend: showLegend,
        legend: {
            x: 1,
            xanchor: 'right',
            y: 1,
            font: {
                color: textColor
            }
        },
        margin: { t: 20, r: 20, b: 40, l: 50 },
        hovermode: 'closest'
    };

    const config = {
        responsive: true,
        displayModeBar: false
    };

    Plotly.newPlot(plotDiv, traces, layout, config);
}

function plot3D() {
    const expr = document.getElementById('expr-3d').value;
    const xMin = parseFloat(document.getElementById('x-min').value);
    const xMax = parseFloat(document.getElementById('x-max').value);
    const yMin = parseFloat(document.getElementById('y-min').value);
    const yMax = parseFloat(document.getElementById('y-max').value);

    const xValues = [];
    const yValues = [];
    const zValues = [];

    const step = (xMax - xMin) / 50;

    for (let x = xMin; x <= xMax; x += step) {
        const row = [];
        for (let y = yMin; y <= yMax; y += step) {
            try {
                const z = math.evaluate(expr, { x: x, y: y });
                row.push(z);
            } catch {
                row.push(null);
            }
        }
        zValues.push(row);
    }

    for (let x = xMin; x <= xMax; x += step) {
        xValues.push(x);
    }
    for (let y = yMin; y <= yMax; y += step) {
        yValues.push(y);
    }

    const trace = {
        x: xValues,
        y: yValues,
        z: zValues,
        type: 'surface',
        colorscale: [
            [0, '#3b82f6'],
            [0.5, '#8b5cf6'],
            [1, '#ec4899']
        ],
        showscale: true
    };

    const textColor = getComputedStyle(document.documentElement).getPropertyValue('--text-main').trim();

    const layout = {
        paper_bgcolor: 'rgba(0,0,0,0)',
        plot_bgcolor: 'rgba(0,0,0,0)',
        font: {
            color: textColor,
            family: 'Outfit, sans-serif',
            size: 12
        },
        scene: {
            xaxis: {
                title: {
                    text: 'x',
                    font: { color: textColor }
                },
                tickfont: { color: textColor },
                gridcolor: 'rgba(148, 163, 184, 0.2)',
                color: textColor
            },
            yaxis: {
                title: {
                    text: 'y',
                    font: { color: textColor }
                },
                tickfont: { color: textColor },
                gridcolor: 'rgba(148, 163, 184, 0.2)',
                color: textColor
            },
            zaxis: {
                title: {
                    text: 'z',
                    font: { color: textColor }
                },
                tickfont: { color: textColor },
                gridcolor: 'rgba(148, 163, 184, 0.2)',
                color: textColor
            },
            bgcolor: 'rgba(0,0,0,0)'
        },
        margin: { t: 20, r: 20, b: 20, l: 20 }
    };

    const config = {
        responsive: true,
        displayModeBar: false
    };

    Plotly.newPlot(plotDiv, [trace], layout, config);
}

function zoomAxis(range, factor) {
    if (!range) return [-10, 10];
    const center = (range[0] + range[1]) / 2;
    const span = (range[1] - range[0]) * factor / 2;
    return [center - span, center + span];
}

function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

init();
