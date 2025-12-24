/**
 * Calculus Module
 */

const viewId = 'calculus-view';
const container = document.getElementById(viewId);

function init() {
    container.innerHTML = `
        <div class="calculus-wrapper glass-panel">
            <h3>Calculus Operations</h3>
            
            <div class="calc-tabs">
                <button class="tab-btn active" data-mode="diff">Derivative</button>
                <button class="tab-btn" data-mode="int">Integral</button>
                <button class="tab-btn" data-mode="limit">Limit</button>
            </div>

            <div class="input-group">
                <label>Function f(x)</label>
                <input type="text" id="calc-func-input" placeholder="e.g. x^2, sin(x), log(x)">
            </div>

            <div id="limit-inputs" class="input-group" style="display: none;">
                <label>Approaches (x -> a)</label>
                <input type="text" id="calc-limit-val" placeholder="e.g. 0, Infinity">
            </div>

            <button id="calc-compute-btn" class="action-btn">Compute</button>

            <div class="result-area">
                <label>Result</label>
                <div id="calc-result" class="result-box"></div>
            </div>
        </div>
    `;

    attachEventListeners();
}

function attachEventListeners() {
    const tabs = container.querySelectorAll('.tab-btn');
    const limitInputs = document.getElementById('limit-inputs');
    const computeBtn = document.getElementById('calc-compute-btn');
    const input = document.getElementById('calc-func-input');
    const limitVal = document.getElementById('calc-limit-val');
    const resultBox = document.getElementById('calc-result');

    let currentMode = 'diff';

    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            currentMode = tab.dataset.mode;

            limitInputs.style.display = currentMode === 'limit' ? 'block' : 'none';
        });
    });

    computeBtn.addEventListener('click', () => {
        const expression = input.value;
        if (!expression) return;

        try {
            let result;
            switch (currentMode) {
                case 'diff':
                    result = nerdamer(`diff(${expression}, x)`).toString();
                    break;
                case 'int':
                    result = nerdamer(`integrate(${expression}, x)`).toString();
                    break;
                case 'limit':
                    const val = limitVal.value || '0';
                    result = nerdamer(`limit(${expression}, x, ${val})`).toString();
                    break;
            }
            resultBox.innerHTML = `<div class="success-result">${result}</div>`;
        } catch (error) {
            resultBox.innerHTML = `<div class="error-result">Error: ${error.message}</div>`;
        }
    });
}

init();
