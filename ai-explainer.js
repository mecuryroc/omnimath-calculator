/**
 * AI Explainer Module
 * Provides step-by-step explanations for mathematical calculations
 */

export class AIExplainer {
    constructor(apiKey = null) {
        this.apiKey = apiKey;
        this.baseUrl = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent';
    }

    setAPIKey(key) {
        this.apiKey = key;
    }

    async explainCalculation(expression, result) {
        // Try AI explanation first if API key is available
        if (this.apiKey) {
            try {
                return await this.getAIExplanation(expression, result);
            } catch (error) {
                console.warn('AI explanation failed, using fallback:', error);
            }
        }

        // Fallback to simple explanation
        return this.getSimpleExplanation(expression, result);
    }

    async getAIExplanation(expression, result) {
        const prompt = `Explain step-by-step how to solve this mathematical expression: ${expression}

The result is: ${result}

Provide a clear, concise explanation suitable for high school students. Include:
1. What mathematical operation or concept is being used
2. Step-by-step solution process
3. Final answer verification

Keep the explanation brief (3-5 steps maximum) and educational. Use simple language.`;

        const response = await fetch(`${this.baseUrl}?key=${this.apiKey}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                contents: [{
                    parts: [{ text: prompt }]
                }],
                generationConfig: {
                    temperature: 0.4,
                    maxOutputTokens: 500
                }
            })
        });

        if (!response.ok) {
            throw new Error(`API request failed: ${response.status}`);
        }

        const data = await response.json();

        if (data.candidates && data.candidates[0]?.content?.parts?.[0]?.text) {
            return data.candidates[0].content.parts[0].text;
        }

        throw new Error('Invalid API response format');
    }

    getSimpleExplanation(expression, result) {
        // Detect operation type and provide basic explanation
        const expr = expression.toLowerCase();

        // Trigonometric functions
        if (expr.includes('sin(') || expr.includes('cos(') || expr.includes('tan(')) {
            return this.explainTrig(expression, result);
        }

        // Square root
        if (expr.includes('sqrt(')) {
            return this.explainSqrt(expression, result);
        }

        // Exponents
        if (expr.includes('^')) {
            return this.explainExponent(expression, result);
        }

        // Logarithms
        if (expr.includes('log(') || expr.includes('ln(')) {
            return this.explainLog(expression, result);
        }

        // Factorial
        if (expr.includes('!')) {
            return this.explainFactorial(expression, result);
        }

        // Basic arithmetic
        if (expr.match(/[+\-*/]/)) {
            return this.explainArithmetic(expression, result);
        }

        // Default explanation
        return `Expression: ${expression}\nResult: ${result}\n\nThis calculation was evaluated using standard mathematical operations.`;
    }

    explainTrig(expression, result) {
        return `🔢 Trigonometric Function

Expression: ${expression}
Result: ${result}

Explanation:
1. This uses a trigonometric function (sin, cos, or tan)
2. The input angle is evaluated
3. The trigonometric ratio is calculated
4. Result: ${result}

Note: Make sure your calculator is in the correct angle mode (degrees/radians).`;
    }

    explainSqrt(expression, result) {
        return `🔢 Square Root

Expression: ${expression}
Result: ${result}

Explanation:
1. Square root finds a number that, when multiplied by itself, equals the input
2. √n means "what number times itself equals n?"
3. Result: ${result}

Verification: ${result} × ${result} = ${Math.pow(parseFloat(result), 2)}`;
    }

    explainExponent(expression, result) {
        return `🔢 Exponentiation

Expression: ${expression}
Result: ${result}

Explanation:
1. Exponentiation means repeated multiplication
2. a^b means "multiply a by itself b times"
3. The base is raised to the power of the exponent
4. Result: ${result}`;
    }

    explainLog(expression, result) {
        return `🔢 Logarithm

Expression: ${expression}
Result: ${result}

Explanation:
1. Logarithm is the inverse of exponentiation
2. log(x) asks "what power do we raise 10 to get x?"
3. ln(x) uses base e (natural logarithm)
4. Result: ${result}`;
    }

    explainFactorial(expression, result) {
        return `🔢 Factorial

Expression: ${expression}
Result: ${result}

Explanation:
1. Factorial (n!) means multiply all positive integers from 1 to n
2. Example: 5! = 5 × 4 × 3 × 2 × 1
3. Result: ${result}`;
    }

    explainArithmetic(expression, result) {
        return `🔢 Arithmetic Calculation

Expression: ${expression}
Result: ${result}

Explanation:
1. The expression is evaluated following order of operations (PEMDAS)
2. Parentheses first, then Exponents, then Multiplication/Division, then Addition/Subtraction
3. Each operation is performed left to right
4. Final result: ${result}`;
    }
}

// Export singleton instance
export const explainer = new AIExplainer();
