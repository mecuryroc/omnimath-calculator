/**
 * Geometry Module
 */

const viewId = 'geometry-view';
const container = document.getElementById(viewId);

const shapes = {
    circle: { name: 'Circle', inputs: ['Radius'], formulas: { Area: 'πr²', Circumference: '2πr' } },
    rectangle: { name: 'Rectangle', inputs: ['Length', 'Width'], formulas: { Area: 'l × w', Perimeter: '2(l + w)' } },
    triangle: { name: 'Triangle', inputs: ['Base', 'Height', 'Side A', 'Side B', 'Side C'], formulas: { Area: '0.5 × b × h', Perimeter: 'a + b + c' } },
    sphere: { name: 'Sphere', inputs: ['Radius'], formulas: { Volume: '4/3πr³', SurfaceArea: '4πr²' } },
    cube: { name: 'Cube', inputs: ['Side'], formulas: { Volume: 's³', SurfaceArea: '6s²' } }
};

function init() {
    container.innerHTML = `
        <div class="geometry-wrapper glass-panel">
            <h3>Geometry Calculator</h3>
            
            <div class="shape-selector">
                <label>Select Shape</label>
                <select id="geo-shape-select">
                    ${Object.keys(shapes).map(key => `<option value="${key}">${shapes[key].name}</option>`).join('')}
                </select>
            </div>

            <div id="geo-inputs" class="geo-inputs">
                <!-- Dynamic Inputs -->
            </div>

            <div class="geo-actions">
                <button id="geo-calc-btn" class="action-btn">Calculate</button>
            </div>

            <div id="geo-results" class="geo-results">
                <!-- Results -->
            </div>
        </div>
    `;

    attachEventListeners();
    updateInputs('circle'); // Default
}

function attachEventListeners() {
    const select = document.getElementById('geo-shape-select');
    const calcBtn = document.getElementById('geo-calc-btn');

    select.addEventListener('change', () => {
        updateInputs(select.value);
        document.getElementById('geo-results').innerHTML = '';
    });

    calcBtn.addEventListener('click', calculate);
}

function updateInputs(shapeKey) {
    const inputsContainer = document.getElementById('geo-inputs');
    const shape = shapes[shapeKey];

    inputsContainer.innerHTML = shape.inputs.map(input => `
        <div class="input-group">
            <label>${input}</label>
            <input type="number" class="geo-input-field" data-name="${input}" placeholder="Enter ${input}">
        </div>
    `).join('');
}

function calculate() {
    const shapeKey = document.getElementById('geo-shape-select').value;
    const inputs = Array.from(document.querySelectorAll('.geo-input-field'));
    const values = {};

    inputs.forEach(input => {
        values[input.dataset.name] = parseFloat(input.value) || 0;
    });

    let results = [];

    switch (shapeKey) {
        case 'circle':
            const r = values['Radius'];
            results.push(`Area: ${(Math.PI * r * r).toFixed(4)}`);
            results.push(`Circumference: ${(2 * Math.PI * r).toFixed(4)}`);
            break;
        case 'rectangle':
            const l = values['Length'];
            const w = values['Width'];
            results.push(`Area: ${(l * w).toFixed(4)}`);
            results.push(`Perimeter: ${(2 * (l + w)).toFixed(4)}`);
            break;
        case 'triangle':
            const b = values['Base'];
            const h = values['Height'];
            const s1 = values['Side A'];
            const s2 = values['Side B'];
            const s3 = values['Side C'];
            // Only calculate area if base/height provided
            if (b && h) results.push(`Area: ${(0.5 * b * h).toFixed(4)}`);
            // Only calculate perimeter if sides provided
            if (s1 && s2 && s3) results.push(`Perimeter: ${(s1 + s2 + s3).toFixed(4)}`);
            break;
        case 'sphere':
            const rs = values['Radius'];
            results.push(`Volume: ${((4 / 3) * Math.PI * Math.pow(rs, 3)).toFixed(4)}`);
            results.push(`Surface Area: ${(4 * Math.PI * Math.pow(rs, 2)).toFixed(4)}`);
            break;
        case 'cube':
            const s = values['Side'];
            results.push(`Volume: ${(Math.pow(s, 3)).toFixed(4)}`);
            results.push(`Surface Area: ${(6 * Math.pow(s, 2)).toFixed(4)}`);
            break;
    }

    const resultsContainer = document.getElementById('geo-results');
    resultsContainer.innerHTML = results.map(res => `<div class="result-item">${res}</div>`).join('');
}

init();
