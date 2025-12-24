/**
 * Finance Module
 */

const viewId = 'finance-view';
const container = document.getElementById(viewId);

function init() {
    container.innerHTML = `
        <div class="finance-wrapper glass-panel">
            <h3>Finance Tools</h3>
            
            <div class="calc-tabs">
                <button class="tab-btn active" data-tab="compound">Compound Interest</button>
                <button class="tab-btn" data-tab="loan">Loan Repayment</button>
            </div>

            <div id="compound-tab" class="tab-content active">
                <div class="finance-form">
                    <div class="input-group">
                        <label>Principal Amount ($)</label>
                        <input type="number" id="ci-principal" value="1000">
                    </div>
                    <div class="input-group">
                        <label>Annual Rate (%)</label>
                        <input type="number" id="ci-rate" value="5">
                    </div>
                    <div class="input-group">
                        <label>Time (Years)</label>
                        <input type="number" id="ci-time" value="10">
                    </div>
                    <div class="input-group">
                        <label>Compounds per Year</label>
                        <select id="ci-frequency">
                            <option value="1">Annually (1)</option>
                            <option value="4">Quarterly (4)</option>
                            <option value="12" selected>Monthly (12)</option>
                            <option value="365">Daily (365)</option>
                        </select>
                    </div>
                    <button id="calc-ci-btn" class="action-btn">Calculate</button>
                    
                    <div class="finance-result" id="ci-result">
                        <div class="result-row">
                            <span>Total Amount:</span>
                            <span class="val" id="ci-total">--</span>
                        </div>
                        <div class="result-row">
                            <span>Interest Earned:</span>
                            <span class="val" id="ci-interest">--</span>
                        </div>
                    </div>
                </div>
            </div>

            <div id="loan-tab" class="tab-content">
                <div class="finance-form">
                    <div class="input-group">
                        <label>Loan Amount ($)</label>
                        <input type="number" id="loan-amount" value="50000">
                    </div>
                    <div class="input-group">
                        <label>Annual Interest Rate (%)</label>
                        <input type="number" id="loan-rate" value="4.5">
                    </div>
                    <div class="input-group">
                        <label>Loan Term (Years)</label>
                        <input type="number" id="loan-term" value="5">
                    </div>
                    <button id="calc-loan-btn" class="action-btn">Calculate</button>

                    <div class="finance-result" id="loan-result">
                        <div class="result-row">
                            <span>Monthly Payment:</span>
                            <span class="val" id="loan-payment">--</span>
                        </div>
                        <div class="result-row">
                            <span>Total Interest:</span>
                            <span class="val" id="loan-interest">--</span>
                        </div>
                        <div class="result-row">
                            <span>Total Payment:</span>
                            <span class="val" id="loan-total">--</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;

    attachEventListeners();
}

function attachEventListeners() {
    // Tabs
    container.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            container.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
            container.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));

            btn.classList.add('active');
            document.getElementById(`${btn.dataset.tab}-tab`).classList.add('active');
        });
    });

    // Compound Interest
    document.getElementById('calc-ci-btn').addEventListener('click', calculateCompoundInterest);

    // Loan Repayment
    document.getElementById('calc-loan-btn').addEventListener('click', calculateLoan);
}

function calculateCompoundInterest() {
    const p = parseFloat(document.getElementById('ci-principal').value);
    const r = parseFloat(document.getElementById('ci-rate').value) / 100;
    const t = parseFloat(document.getElementById('ci-time').value);
    const n = parseFloat(document.getElementById('ci-frequency').value);

    if (isNaN(p) || isNaN(r) || isNaN(t)) return;

    const amount = p * Math.pow((1 + r / n), n * t);
    const interest = amount - p;

    document.getElementById('ci-total').textContent = formatCurrency(amount);
    document.getElementById('ci-interest').textContent = formatCurrency(interest);
}

function calculateLoan() {
    const p = parseFloat(document.getElementById('loan-amount').value);
    const r = parseFloat(document.getElementById('loan-rate').value) / 100 / 12; // Monthly rate
    const n = parseFloat(document.getElementById('loan-term').value) * 12; // Total months

    if (isNaN(p) || isNaN(r) || isNaN(n)) return;

    // EMI Formula: P * r * (1 + r)^n / ((1 + r)^n - 1)
    const emi = (p * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
    const totalPayment = emi * n;
    const totalInterest = totalPayment - p;

    document.getElementById('loan-payment').textContent = formatCurrency(emi);
    document.getElementById('loan-total').textContent = formatCurrency(totalPayment);
    document.getElementById('loan-interest').textContent = formatCurrency(totalInterest);
}

function formatCurrency(num) {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(num);
}

init();
