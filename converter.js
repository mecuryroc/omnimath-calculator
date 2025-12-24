/**
 * Unit Converter Module
 */

const viewId = 'converter-view';

const units = {
    length: ['meter', 'inch', 'foot', 'yard', 'mile', 'kilometer', 'centimeter', 'millimeter'],
    weight: ['gram', 'kilogram', 'ounce', 'pound', 'ton'],
    temperature: ['degC', 'degF', 'kelvin'],
    data: ['b', 'kb', 'mb', 'gb', 'tb']
};

function init() {
    const container = document.getElementById(viewId);
    if (!container) {
        console.error(`Container element with id '${viewId}' not found`);
        return;
    }

    container.innerHTML = `
        <div class="converter-wrapper glass-panel">
            <h3>Unit Converter</h3>
            
            <div class="converter-controls">
                <div class="category-selector">
                    <label>Category</label>
                    <select id="unit-category">
                        <option value="length">Length</option>
                        <option value="weight">Weight</option>
                        <option value="temperature">Temperature</option>
                        <option value="data">Data</option>
                    </select>
                </div>

                <div class="conversion-row">
                    <div class="input-group">
                        <label>From</label>
                        <input type="number" id="convert-input" value="1" placeholder="Enter value">
                        <select id="unit-from"></select>
                    </div>

                    <div class="swap-icon">⇄</div>

                    <div class="input-group">
                        <label>To</label>
                        <div id="convert-result" class="result-display">--</div>
                        <select id="unit-to"></select>
                    </div>
                </div>
            </div>
        </div>
    `;

    populateUnits('length');
    attachEventListeners();
    convert();
}

function populateUnits(category) {
    const fromSelect = document.getElementById('unit-from');
    const toSelect = document.getElementById('unit-to');
    const categoryUnits = units[category];

    const options = categoryUnits.map(u => `<option value="${u}">${formatUnitName(u)}</option>`).join('');

    fromSelect.innerHTML = options;
    toSelect.innerHTML = options;

    // Set defaults
    if (category === 'length') {
        toSelect.value = 'foot';
    } else if (category === 'temperature') {
        fromSelect.value = 'degC';
        toSelect.value = 'degF';
    } else {
        toSelect.selectedIndex = 1;
    }
}

function formatUnitName(unit) {
    if (unit === 'degC') return 'Celsius (°C)';
    if (unit === 'degF') return 'Fahrenheit (°F)';
    return unit.charAt(0).toUpperCase() + unit.slice(1);
}

function convert() {
    const input = document.getElementById('convert-input');
    const val = parseFloat(input.value);
    const from = document.getElementById('unit-from').value;
    const to = document.getElementById('unit-to').value;
    const resultDisplay = document.getElementById('convert-result');

    if (isNaN(val) || val === null || val === undefined) {
        resultDisplay.textContent = '--';
        return;
    }

    if (!from || !to) {
        resultDisplay.textContent = '--';
        return;
    }

    try {
        let result;
        // Math.js unit conversion
        const unitValue = math.unit(val, from);
        result = unitValue.to(to).toNumber();

        // Formatting
        if (Math.abs(result) < 0.0001 || Math.abs(result) > 10000) {
            resultDisplay.textContent = result.toExponential(4);
        } else {
            resultDisplay.textContent = parseFloat(result.toFixed(4));
        }
    } catch (error) {
        console.error('Conversion error:', error);
        resultDisplay.textContent = 'Error';
    }
}

function attachEventListeners() {
    const categorySelect = document.getElementById('unit-category');
    const input = document.getElementById('convert-input');
    const fromSelect = document.getElementById('unit-from');
    const toSelect = document.getElementById('unit-to');

    categorySelect.addEventListener('change', (e) => {
        populateUnits(e.target.value);
        convert();
    });

    input.addEventListener('input', convert);
    fromSelect.addEventListener('change', convert);
    toSelect.addEventListener('change', convert);
}

init();
