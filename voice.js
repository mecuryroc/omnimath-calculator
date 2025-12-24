/**
 * Voice Control Module
 * Uses Web Speech API to control the calculator
 */

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
let recognition;
let isListening = false;

export function initVoiceControl() {
    if (!SpeechRecognition) {
        console.warn('Speech Recognition API not supported in this browser.');
        return;
    }

    recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
        isListening = true;
        updateVoiceUI(true);
    };

    recognition.onend = () => {
        isListening = false;
        updateVoiceUI(false);
    };

    recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        console.log('Voice Command:', transcript);
        processVoiceCommand(transcript);
    };

    createVoiceButton();
}

function createVoiceButton() {
    const btn = document.createElement('button');
    btn.id = 'voice-btn';
    btn.className = 'voice-fab';
    btn.innerHTML = '🎤';
    btn.title = 'Speak Math Command';

    btn.addEventListener('click', toggleVoice);
    document.body.appendChild(btn);
}

function toggleVoice() {
    if (isListening) {
        recognition.stop();
    } else {
        recognition.start();
    }
}

function updateVoiceUI(listening) {
    const btn = document.getElementById('voice-btn');
    if (listening) {
        btn.classList.add('listening');
        btn.innerHTML = '⏹️';
    } else {
        btn.classList.remove('listening');
        btn.innerHTML = '🎤';
    }
}

function processVoiceCommand(command) {
    // Simple parsing logic
    // Replace spoken words with operators
    let processed = command.toLowerCase();

    const replacements = {
        'plus': '+',
        'minus': '-',
        'times': '*',
        'multiplied by': '*',
        'divided by': '/',
        'over': '/',
        'power of': '^',
        'squared': '^2',
        'cubed': '^3',
        'square root of': 'sqrt(',
        'root': 'sqrt(',
        'sine': 'sin(',
        'cosine': 'cos(',
        'tangent': 'tan(',
        'equals': '',
        'calculate': '',
        'what is': ''
    };

    for (const [key, value] of Object.entries(replacements)) {
        processed = processed.replace(new RegExp(key, 'g'), value);
    }

    // Clean up
    processed = processed.replace(/[^0-9+\-*/().^a-z]/g, '');

    // Inject into active input
    const activeInput = document.querySelector('.module-view.active input');
    if (activeInput) {
        activeInput.value = processed;
        // Trigger input event if needed by the module
        activeInput.dispatchEvent(new Event('input'));

        // If it looks like a complete expression, try to evaluate (simulating Enter)
        // This depends on the module. For Calculator, we might want to trigger the eval button.
        if (document.querySelector('.module-view.active .btn-equal')) {
            // Optional: Auto-calculate
            // document.querySelector('.module-view.active .btn-equal').click();
        }
    } else {
        alert(`Heard: "${command}" -> "${processed}" (No active input found)`);
    }
}
