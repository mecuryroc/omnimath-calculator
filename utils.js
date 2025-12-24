/**
 * Utility functions for OmniMath
 */

/**
 * Shows a loading spinner overlay
 * @param {string} message - Optional message to display
 * @returns {HTMLElement} The loading overlay element
 */
export function showLoading(message = 'Processing...') {
    // Remove any existing loading overlay
    hideLoading();
    
    // Create loading overlay
    const overlay = document.createElement('div');
    overlay.className = 'loading-overlay';
    overlay.innerHTML = `
        <div style="text-align: center; color: var(--text-main);">
            <div class="loading-spinner"></div>
            <div style="margin-top: 1rem;">${message}</div>
        </div>
    `;
    
    document.body.appendChild(overlay);
    return overlay;
}

/**
 * Hides the loading spinner overlay
 */
export function hideLoading() {
    const existingOverlay = document.querySelector('.loading-overlay');
    if (existingOverlay) {
        existingOverlay.remove();
    }
}

/**
 * Wraps an async function with loading spinner
 * @param {Function} asyncFn - The async function to wrap
 * @param {string} message - Optional loading message
 * @returns {Function} Wrapped function that shows loading spinner
 */
export function withLoading(asyncFn, message) {
    return async function(...args) {
        const overlay = showLoading(message);
        try {
            const result = await asyncFn(...args);
            return result;
        } finally {
            hideLoading();
        }
    };
}

/**
 * Adds enhanced hover effects to buttons
 * @param {HTMLElement} element - The element to enhance
 */
export function enhanceButton(element) {
    if (!element) return;
    
    element.classList.add('enhanced-btn');
}

/**
 * Adds pulse glow effect to an element
 * @param {HTMLElement} element - The element to enhance
 */
export function addPulseGlow(element) {
    if (!element) return;
    
    element.classList.add('pulse-glow');
}

/**
 * Adds float animation to an element
 * @param {HTMLElement} element - The element to animate
 */
export function addFloatAnimation(element) {
    if (!element) return;
    
    element.classList.add('float-animation');
}

/**
 * Applies gradient text effect
 * @param {HTMLElement} element - The element to enhance
 */
export function applyGradientText(element) {
    if (!element) return;
    
    element.classList.add('gradient-text');
}