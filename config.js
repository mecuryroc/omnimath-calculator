/**
 * Configuration Module
 * Manages API keys and app settings
 */

export function getAPIKey() {
    // Try to get from localStorage first
    let apiKey = localStorage.getItem('gemini-api-key');
    return apiKey || null;
}

export function setAPIKey(key) {
    if (key && key.trim()) {
        localStorage.setItem('gemini-api-key', key.trim());
        return true;
    }
    return false;
}

export function clearAPIKey() {
    localStorage.removeItem('gemini-api-key');
}

export function promptForAPIKey() {
    const message = `Enter your Google Gemini API key (optional):

Get a free API key at: https://makersuite.google.com/app/apikey

Note: Without an API key, you'll get basic explanations instead of AI-powered ones.

Leave blank to skip.`;

    const apiKey = prompt(message);

    if (apiKey && apiKey.trim()) {
        setAPIKey(apiKey);
        return apiKey.trim();
    }

    return null;
}

export function hasAPIKey() {
    return !!getAPIKey();
}
