/**
 * Algebra Module
 */

import { explainer } from './ai-explainer.js';
import { showLoading, hideLoading } from './utils.js';

const viewId = 'algebra-view';
const container = document.getElementById(viewId);

function init() {
    container.innerHTML = `
        <div class="algebra-wrapper glass-panel">
            <h3>Algebra Solver</h3>
            <div class="input-group">
                <label>Enter Equation or Expression</label>
                <div class="input-with-btn">
                    <input type="text" id="alg-input" placeholder="e.g. x^2 + 5x + 6 = 0 or (x+1)(x-2)">
                    <button id="alg-solve-btn" class="action-btn">Solve</button>
                </div>
            </div>
            
            <div class="keyboard-toggle">
                <button id="alg-keyboard-toggle" class="toggle-btn">
                    <span class="toggle-icon">🔤</span> Algebraic Keyboard
                </button>
            </div>
            
            <div id="alg-algebraic-keyboard" class="algebraic-keyboard" style="display: none;">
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
                        <button class="alg-btn" data-value="{" title="curly brace">{</button>
                        <button class="alg-btn" data-value="}" title="curly brace">}</button>
                        <button class="alg-btn" data-value="," title="comma">,</button>
                    </div>
                    <div class="keyboard-row">
                        <button class="alg-btn" data-value="+" title="plus">+</button>
                        <button class="alg-btn" data-value="-" title="minus">-</button>
                        <button class="alg-btn" data-value="=" title="equals">=</button>
                        <button class="alg-btn" data-value="<" title="less than"><</button>
                        <button class="alg-btn" data-value=">" title="greater than">></button>
                        <button class="alg-btn" data-value="." title="decimal">.</button>
                        <button class="alg-btn btn-clear" data-action="clear" title="clear">⌫</button>
                    </div>
                </div>
            </div>
            
            <div class="options-group">
                <button class="option-btn active" data-action="solve">Solve for x</button>
                <button class="option-btn" data-action="expand">Expand</button>
                <button class="option-btn" data-action="simplify">Simplify</button>
                <button class="option-btn" data-action="factor">Factor</button>
            </div>

            <div class="result-area">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
                    <label>Result</label>
                    <button id="alg-explain-btn" class="icon-btn" title="Explain Solution" style="display: none;">
                        💡 Explain
                    </button>
                </div>
                <div id="alg-result" class="result-box"></div>
                <div id="alg-explanation" class="explanation-box" style="display: none;"></div>
            </div>
        </div>
    `;

    attachEventListeners();
}

function attachEventListeners() {
    const input = document.getElementById('alg-input');
    const solveBtn = document.getElementById('alg-solve-btn');
    const resultBox = document.getElementById('alg-result');
    const optionBtns = container.querySelectorAll('.option-btn');
    const keyboardToggle = document.getElementById('alg-keyboard-toggle');
    const algebraicKeyboard = document.getElementById('alg-algebraic-keyboard');
    const algBtns = container.querySelectorAll('.alg-btn');

    let currentAction = 'solve';

    // Keyboard toggle
    if (keyboardToggle && algebraicKeyboard) {
        keyboardToggle.addEventListener('click', () => {
            const isVisible = algebraicKeyboard.style.display !== 'none';
            algebraicKeyboard.style.display = isVisible ? 'none' : 'block';
            keyboardToggle.classList.toggle('active', !isVisible);
        });
    }

    // Algebraic keyboard buttons
    algBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const action = btn.dataset.action;
            const value = btn.dataset.value;

            if (action === 'clear') {
                // Backspace - remove last character
                input.value = input.value.slice(0, -1);
            } else if (value) {
                // Insert value at cursor position
                const cursorPos = input.selectionStart;
                const textBefore = input.value.substring(0, cursorPos);
                const textAfter = input.value.substring(cursorPos);
                input.value = textBefore + value + textAfter;

                // Move cursor to after inserted text
                const newCursorPos = cursorPos + value.length;
                input.setSelectionRange(newCursorPos, newCursorPos);
                input.focus();
            }
        });
    });

    optionBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            optionBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentAction = btn.dataset.action;

            // Update button text based on action
            solveBtn.textContent = currentAction.charAt(0).toUpperCase() + currentAction.slice(1);
        });
    });

    const explainBtn = document.getElementById('alg-explain-btn');
    const explanationBox = document.getElementById('alg-explanation');
    let lastExpression = '';
    let lastResult = '';

    // Explain button click handler
    if (explainBtn) {
        explainBtn.addEventListener('click', async () => {
            if (!lastExpression || !lastResult) return;

            explanationBox.style.display = 'block';
            explanationBox.innerHTML = '<div class="loading">🤔 Generating explanation...</div>';

            try {
                const explanation = await explainer.explainCalculation(
                    `${currentAction}: ${lastExpression}`,
                    lastResult
                );

                explanationBox.innerHTML = `<div class="explanation-content">${explanation.replace(/\n/g, '<br>')}</div>`;
            } catch (error) {
                explanationBox.innerHTML = `<div class="error-result">Failed to generate explanation: ${error.message}</div>`;
            }
        });
    }

    solveBtn.addEventListener('click', () => {
        const expression = input.value;
        if (!expression) return;

        // Hide explanation when solving new problem
        if (explanationBox) {
            explanationBox.style.display = 'none';
        }

        // Show loading spinner
        const loadingOverlay = showLoading('Solving algebra problem...');
        
        // Use setTimeout to allow UI to update before heavy computation
        setTimeout(() => {
            try {
                let result;
                switch (currentAction) {
                    case 'solve':
                        // nerdamer.solve(equation, variable)
                        result = nerdamer.solve(expression, 'x').toString();
                        break;
                    case 'expand':
                        result = nerdamer(expression).expand().toString();
                        break;
                    case 'simplify':
                        result = nerdamer(expression).toString();
                        break;
                    case 'factor':
                        // nerdamer doesn't have a direct 'factor' function exposed simply in the core without plugins sometimes,
                        // but let's try the standard way or just simplify.
                        // Actually nerdamer has a factor function if loaded.
                        // Let's check if it works, otherwise fallback.
                        result = nerdamer('factor(' + expression + ')').toString();
                        break;
                }

                // Format result for better readability
                // Replace brackets with more readable format if it's a list of roots
                if (result.startsWith('[') && result.endsWith(']')) {
                    result = result.substring(1, result.length - 1).split(',').join(', ');
                }

                // Store for explanation
                lastExpression = expression;
                lastResult = result;

                resultBox.innerHTML = `<div class="success-result">${result}</div>`;

                // Show explain button
                if (explainBtn) {
                    explainBtn.style.display = 'inline-flex';
                }
            } catch (error) {
                resultBox.innerHTML = `<div class="error-result">Error: ${error.message}</div>`;
                // Hide explain button on error
                if (explainBtn) {
                    explainBtn.style.display = 'none';
                }
            } finally {
                // Hide loading spinner
                hideLoading();
            }
        }, 10);
    });
}

init();
