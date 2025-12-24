/**
 * Scientific Calculator Module
 */

const viewId = 'calculator-view';
const container = document.getElementById(viewId);
import { explainer } from './ai-explainer.js';
import { withLoading, showLoading, hideLoading } from './utils.js';
// Calculator State
let expression = '';
let result = '';
let history = [];

// Layout Configuration
const buttons = [
    { label: 'C', type: 'action', value: 'clear', class: 'btn-clear' },
    { label: '(', type: 'operator', value: '(' },
    { label: ')', type: 'operator', value: ')' },
    { label: '÷', type: 'operator', value: '/' },

    { label: 'sin', type: 'func', value: 'sin(' },
    { label: 'cos', type: 'func', value: 'cos(' },
    { label: 'tan', type: 'func', value: 'tan(' },
    { label: 'deg', type: 'toggle', value: 'deg', id: 'angle-mode' }, // Placeholder for mode toggle

    { label: '7', type: 'number', value: '7' },
    { label: '8', type: 'number', value: '8' },
    { label: '9', type: 'number', value: '9' },
    { label: '×', type: 'operator', value: '*' },

    { label: 'ln', type: 'func', value: 'log(' },
    { label: 'log', type: 'func', value: 'log10(' },
    { label: '√', type: 'func', value: 'sqrt(' },
    { label: '^', type: 'operator', value: '^' },

    { label: '4', type: 'number', value: '4' },
    { label: '5', type: 'number', value: '5' },
    { label: '6', type: 'number', value: '6' },
    { label: '-', type: 'operator', value: '-' },

    { label: 'π', type: 'constant', value: 'pi' },
    { label: 'e', type: 'constant', value: 'e' },
    { label: '!', type: 'operator', value: '!' },
    { label: 'mod', type: 'operator', value: 'mod' },

    { label: '1', type: 'number', value: '1' },
    { label: '2', type: 'number', value: '2' },
    { label: '3', type: 'number', value: '3' },
    { label: '+', type: 'operator', value: '+' },

    { label: 'Ans', type: 'constant', value: 'ans' },
    { label: 'EXP', type: 'operator', value: 'e' }, // Scientific notation
    { label: '.', type: 'number', value: '.' },
    { label: '=', type: 'action', value: 'eval', class: 'btn-equal' },

    { label: '0', type: 'number', value: '0', class: 'btn-zero' },
    { label: '⌫', type: 'action', value: 'backspace' },
];

// Initialize UI
function init() {
    container.innerHTML = `
        <div class="calculator-wrapper">
            <div class="display-container">
                <div class="history-header">
                    <div class="history-display" id="calc-history"></div>
                    <button id="explain-btn" class="icon-btn" title="Explain Solution" style="display: none;">💡</button>
                    <button id="export-btn" class="icon-btn" title="Export History">📥</button>
                </div>
                <input type="text" class="main-display" id="calc-input" placeholder="0" readonly>
            </div>
            
            <div class="keyboard-toggle">
                <button id="algebra-toggle" class="toggle-btn">
                    <span class="toggle-icon">🔤</span> Algebraic Keyboard
                </button>
            </div>
            
            <div id="algebraic-keyboard" class="algebraic-keyboard" style="display: none;">
                <div class="keyboard-section">
                    <div class="keyboard-label">Variables</div>
                    <div class="keyboard-row">
                        <button class="alg-btn" data-value="x">x</button>
                        <button class="alg-btn" data-value="y">y</button>
                        <button class="alg-btn" data-value="z">z</button>
                        <button class="alg-btn" data-value="a">a</button>
                        <button class="alg-btn" data-value="b">b</button>
                        <button class="alg-btn" data-value="c">c</button>
                        <button class="alg-btn" data-value="n">n</button>
                    </div>
                </div>
                
                <div class="keyboard-section">
                    <div class="keyboard-label">Greek Letters</div>
                    <div class="keyboard-row">
                        <button class="alg-btn" data-value="alpha" title="alpha">α</button>
                        <button class="alg-btn" data-value="beta" title="beta">β</button>
                        <button class="alg-btn" data-value="gamma" title="gamma">γ</button>
                        <button class="alg-btn" data-value="theta" title="theta">θ</button>
                        <button class="alg-btn" data-value="pi" title="pi">π</button>
                        <button class="alg-btn" data-value="sigma" title="sigma">Σ</button>
                        <button class="alg-btn" data-value="omega" title="omega">Ω</button>
                    </div>
                </div>
                
                <div class="keyboard-section">
                    <div class="keyboard-label">Operators & Symbols</div>
                    <div class="keyboard-row">
                        <button class="alg-btn" data-value="*" title="multiply">×</button>
                        <button class="alg-btn" data-value="/" title="divide">÷</button>
                        <button class="alg-btn" data-value="^2" title="squared">x²</button>
                        <button class="alg-btn" data-value="^3" title="cubed">x³</button>
                        <button class="alg-btn" data-value="^" title="power">xⁿ</button>
                        <button class="alg-btn" data-value="sqrt(" title="square root">√</button>
                        <button class="alg-btn" data-value="cbrt(" title="cube root">∛</button>
                    </div>
                    <div class="keyboard-row">
                        <button class="alg-btn" data-value="abs(" title="absolute value">|x|</button>
                        <button class="alg-btn" data-value="log(" title="logarithm">log</button>
                        <button class="alg-btn" data-value="ln(" title="natural log">ln</button>
                        <button class="alg-btn" data-value="exp(" title="exponential">eˣ</button>
                        <button class="alg-btn" data-value="!" title="factorial">n!</button>
                        <button class="alg-btn" data-value="%" title="modulo">mod</button>
                    </div>
                </div>
                
                <div class="keyboard-section">
                    <div class="keyboard-label">Brackets & Special</div>
                    <div class="keyboard-row">
                        <button class="alg-btn" data-value="(">(</button>
                        <button class="alg-btn" data-value=")">)</button>
                        <button class="alg-btn" data-value="[">[</button>
                        <button class="alg-btn" data-value="]">]</button>
                        <button class="alg-btn" data-value="{">{</button>
                        <button class="alg-btn" data-value="}">}</button>
                        <button class="alg-btn" data-value="," title="comma">,</button>
                    </div>
                </div>
            </div>
            
            <div class="keypad">
                ${buttons.map(btn => `
                    <button class="calc-btn ${btn.class || ''} ${btn.type}" 
                            data-value="${btn.value}" 
                            data-type="${btn.type}">
                        ${btn.label}
                    </button>
                `).join('')}
            </div>
        </div>
    `;

    loadHistory();
    attachEventListeners();
}

function attachEventListeners() {
    const inputDisplay = document.getElementById('calc-input');
    const historyDisplay = document.getElementById('calc-history');

    container.querySelectorAll('.calc-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const type = btn.dataset.type;
            const value = btn.dataset.value;

            handleInput(type, value, inputDisplay, historyDisplay);
        });
    });

    // Keyboard support
    document.addEventListener('keydown', (e) => {
        if (!container.classList.contains('active') && container.parentElement.querySelector('.active') !== container) return;

        const key = e.key;
        if (/[0-9.]/.test(key)) handleInput('number', key, inputDisplay, historyDisplay);
        if (['+', '-', '*', '/', '(', ')', '^', '!'].includes(key)) handleInput('operator', key, inputDisplay, historyDisplay);
        if (key === 'Enter') handleInput('action', 'eval', inputDisplay, historyDisplay);
        if (key === 'Backspace') handleInput('action', 'backspace', inputDisplay, historyDisplay);
        if (key === 'Escape') handleInput('action', 'clear', inputDisplay, historyDisplay);
    });
}

function handleInput(type, value, inputDisplay, historyDisplay) {
    if (type === 'number' || type === 'operator' || type === 'constant' || type === 'func') {
        if (result !== '') {
            if (type === 'number' || type === 'func' || type === 'constant') {
                expression = '';
                result = '';
            } else {
                expression = result;
                result = '';
            }
        }
        expression += value;
    } else if (type === 'action') {
        if (value === 'clear') {
            expression = '';
            result = '';
            historyDisplay.textContent = '';
            inputDisplay.value = '0';
            return;
        } else if (value === 'backspace') {
            if (result !== '') {
                result = '';
                expression = '';
            } else {
                expression = expression.slice(0, -1);
            }
        } else if (value === 'eval') {
            if (!expression) return;

            // Show loading spinner
            const loadingOverlay = showLoading('Calculating...');
            
            // Use setTimeout to allow UI to update before heavy computation
            setTimeout(() => {
                try {
                    // Use scope for Ans support
                    const scope = {
                        ans: history.length > 0 ? parseFloat(history[history.length - 1].result) : 0,
                        e: math.e,
                        pi: math.pi
                    };

                    const evalResult = math.evaluate(expression, scope);
                    const formattedResult = math.format(evalResult, { precision: 14 });

                    historyDisplay.textContent = expression + ' =';
                    result = formattedResult.toString();

                    saveHistory(expression, result);

                    expression = '';
                    inputDisplay.value = result;
                } catch (err) {
                    inputDisplay.value = 'Error';
                    expression = '';
                    result = '';
                } finally {
                    // Hide loading spinner
                    hideLoading();
                }
            }, 10);
        }
    }

    inputDisplay.value = expression || result || '0';
}

function saveHistory(expr, res) {
    history.push({ expression: expr, result: res });
    if (history.length > 50) history.shift();
    localStorage.setItem('omnimath_history', JSON.stringify(history));
}

function loadHistory() {
    const saved = localStorage.getItem('omnimath_history');
    if (saved) {
        history = JSON.parse(saved);
        if (history.length > 0) {
            const last = history[history.length - 1];
            result = last.result;
            document.getElementById('calc-input').value = result;
            document.getElementById('calc-history').textContent = last.expression + ' =';
        }
    }
}

function exportHistory() {
    if (history.length === 0) {
        alert('No history to export!');
        return;
    }

    const csvContent = "data:text/csv;charset=utf-8,"
        + "Expression,Result\n"
        + history.map(e => `"${e.expression}","${e.result}"`).join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "omnimath_history.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

// Run initialization
init();

// Attach export listener after init
document.getElementById('export-btn').addEventListener('click', exportHistory);

// Explanation Logic
const explainBtn = document.getElementById('explain-btn');
let explanationBox = null;

if (explainBtn) {
    explainBtn.addEventListener('click', async () => {
        if (!expression && !result) return;

        // Create explanation box if it doesn't exist
        if (!explanationBox) {
            explanationBox = document.createElement('div');
            explanationBox.id = 'calc-explanation';
            explanationBox.className = 'explanation-box';
            explanationBox.style.marginTop = '1rem';
            document.querySelector('.calculator-wrapper').appendChild(explanationBox);
        }

        explanationBox.style.display = 'block';
        explanationBox.innerHTML = '<div class="loading">🤔 Generating explanation...</div>';

        try {
            // Use the last calculation
            const exprToExplain = history.length > 0 ? history[history.length - 1].expression : expression;
            const resultToExplain = history.length > 0 ? history[history.length - 1].result : result;

            const explanation = await explainer.explainCalculation(
                exprToExplain,
                resultToExplain
            );

            explanationBox.innerHTML = `<div class="explanation-content">${explanation.replace(/\n/g, '<br>')}</div>`;
        } catch (error) {
            explanationBox.innerHTML = `<div class="error-result">Failed to generate explanation: ${error.message}</div>`;
        }
    });
}

// Update handleInput to show/hide explain button
const originalHandleInput = handleInput;
handleInput = function (type, value, inputDisplay, historyDisplay) {
    originalHandleInput(type, value, inputDisplay, historyDisplay);

    if (type === 'action' && value === 'eval') {
        if (explainBtn) explainBtn.style.display = 'inline-flex';
        if (explanationBox) explanationBox.style.display = 'none';
    } else if (type === 'action' && value === 'clear') {
        if (explainBtn) explainBtn.style.display = 'none';
        if (explanationBox) explanationBox.style.display = 'none';
    } else if (type !== 'action') {
        // Hide explanation when typing new input
        if (explanationBox) explanationBox.style.display = 'none';
    }
};

// Secret Developer Panel Code (3030 + equals)
(function () {
    let secretCode = '';
    const calcInput = document.getElementById('calc-input');

    if (calcInput) {
        // Listen for calculator button clicks
        document.addEventListener('click', function (e) {
            if (e.target.classList.contains('calc-btn')) {
                const type = e.target.dataset.type;
                const value = e.target.dataset.value;

                // Track number inputs
                if (type === 'number') {
                    secretCode += value;
                    if (secretCode.length > 4) {
                        secretCode = secretCode.slice(-4);
                    }
                }

                // Check for equals press after typing 3030
                if (type === 'action' && value === 'eval' && secretCode === '3030') {
                    if (window.DevPanel) {
                        window.DevPanel.show();
                        window.DevPanel.log('Secret code activated from calculator!');
                        secretCode = '';
                        // Clear the display
                        setTimeout(() => {
                            calcInput.value = '0';
                            document.getElementById('calc-history').textContent = '';
                        }, 100);
                    }
                }

                // Reset on clear
                if (value === 'clear') {
                    secretCode = '';
                }
            }
        });
    }
})();
