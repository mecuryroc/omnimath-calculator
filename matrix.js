/**
 * Matrix Module
 */

const viewId = 'matrix-view';
const container = document.getElementById(viewId);

function init() {
    container.innerHTML = `
        <div class="matrix-wrapper glass-panel">
            <h3>Matrix Operations</h3>
            
            <div class="matrix-controls">
                <div class="matrix-setup">
                    <h4>Matrix A</h4>
                    <div class="dims-inputs">
                        <input type="number" id="mat-a-rows" value="2" min="1" max="5"> × 
                        <input type="number" id="mat-a-cols" value="2" min="1" max="5">
                        <button id="create-a-btn" class="sm-btn">Set</button>
                    </div>
                    <div id="matrix-a-container" class="matrix-grid-container"></div>
                </div>

                <div class="matrix-setup">
                    <h4>Matrix B</h4>
                    <div class="dims-inputs">
                        <input type="number" id="mat-b-rows" value="2" min="1" max="5"> × 
                        <input type="number" id="mat-b-cols" value="2" min="1" max="5">
                        <button id="create-b-btn" class="sm-btn">Set</button>
                    </div>
                    <div id="matrix-b-container" class="matrix-grid-container"></div>
                </div>
            </div>

            <div class="matrix-actions">
                <div class="action-group">
                    <label>Single Matrix Ops (A)</label>
                    <div class="btn-row">
                        <button data-op="det" class="op-btn">Det(A)</button>
                        <button data-op="inv" class="op-btn">Inv(A)</button>
                        <button data-op="trans" class="op-btn">Trans(A)</button>
                    </div>
                </div>
                <div class="action-group">
                    <label>Two Matrix Ops (A & B)</label>
                    <div class="btn-row">
                        <button data-op="add" class="op-btn">A + B</button>
                        <button data-op="sub" class="op-btn">A - B</button>
                        <button data-op="mul" class="op-btn">A × B</button>
                    </div>
                </div>
            </div>

            <div class="result-area">
                <label>Result</label>
                <div id="matrix-result" class="result-box matrix-result-box"></div>
            </div>
        </div>
    `;

    createMatrixGrid('a', 2, 2);
    createMatrixGrid('b', 2, 2);
    attachEventListeners();
}

function createMatrixGrid(id, rows, cols) {
    // Ensure rows and cols are integers
    rows = parseInt(rows);
    cols = parseInt(cols);

    // Validate dimensions
    if (isNaN(rows) || isNaN(cols) || rows < 1 || cols < 1) {
        console.error('Invalid matrix dimensions');
        return;
    }

    const gridContainer = document.getElementById(`matrix-${id}-container`);
    gridContainer.innerHTML = ''; // Clear previous content
    gridContainer.style.display = 'grid';
    gridContainer.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
    gridContainer.style.gap = '0.5rem';

    let html = '';
    for (let i = 0; i < rows; i++) {
        for (let j = 0; j < cols; j++) {
            html += `<input type="number" class="mat-cell" data-row="${i}" data-col="${j}" value="0">`;
        }
    }
    gridContainer.innerHTML = html;
    gridContainer.dataset.rows = rows;
    gridContainer.dataset.cols = cols;
}

function getMatrixValues(id) {
    const container = document.getElementById(`matrix-${id}-container`);
    const rows = parseInt(container.dataset.rows);
    const cols = parseInt(container.dataset.cols);
    const inputs = container.querySelectorAll('.mat-cell');

    const matrix = [];
    for (let i = 0; i < rows; i++) {
        const row = [];
        for (let j = 0; j < cols; j++) {
            // inputs are linear, index = i * cols + j
            const val = parseFloat(inputs[i * cols + j].value) || 0;
            row.push(val);
        }
        matrix.push(row);
    }
    return matrix;
}

function formatMatrix(matrix) {
    if (typeof matrix === 'number') return matrix.toFixed(4);

    // Check if it's a math.js matrix object
    const data = Array.isArray(matrix) ? matrix : matrix.toArray();

    if (!Array.isArray(data[0])) {
        // Vector or single row
        return `[ ${data.join(', ')} ]`;
    }

    return data.map(row => `[ ${row.map(v => typeof v === 'number' ? v.toFixed(2) : v).join(', ')} ]`).join('<br>');
}

function attachEventListeners() {
    document.getElementById('create-a-btn').addEventListener('click', () => {
        const r = parseInt(document.getElementById('mat-a-rows').value);
        const c = parseInt(document.getElementById('mat-a-cols').value);
        createMatrixGrid('a', r, c);
    });

    document.getElementById('create-b-btn').addEventListener('click', () => {
        const r = parseInt(document.getElementById('mat-b-rows').value);
        const c = parseInt(document.getElementById('mat-b-cols').value);
        createMatrixGrid('b', r, c);
    });

    container.querySelectorAll('.op-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const op = btn.dataset.op;
            const resultBox = document.getElementById('matrix-result');

            try {
                const matA = getMatrixValues('a');
                const matB = getMatrixValues('b');
                let result;

                switch (op) {
                    case 'det':
                        result = math.det(matA);
                        break;
                    case 'inv':
                        result = math.inv(matA);
                        break;
                    case 'trans':
                        result = math.transpose(matA);
                        break;
                    case 'add':
                        result = math.add(matA, matB);
                        break;
                    case 'sub':
                        result = math.subtract(matA, matB);
                        break;
                    case 'mul':
                        result = math.multiply(matA, matB);
                        break;
                }

                resultBox.innerHTML = `<div class="success-result">${formatMatrix(result)}</div>`;
            } catch (error) {
                resultBox.innerHTML = `<div class="error-result">Error: ${error.message}</div>`;
            }
        });
    });
}

init();
