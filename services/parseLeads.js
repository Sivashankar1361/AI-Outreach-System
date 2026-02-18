const { askLLM } = require('../llm');

/**
 * Parses raw text into structured lead objects.
 * @param {string} text - The text extracted from PDF/OCR.
 * @returns {Promise<Array<Object>>} - List of structured leads.
 */
async function parseLeads(text) {
    const systemPrompt = `You are a Lead Parsing AI. Extract contact information from the provided text into a JSON array of objects.
Each object must have: name, email, phone, role, company, location.
If a field is missing, use null.
Return ONLY the JSON array.`;

    const userPrompt = `Extract leads from this text:\n\n${text}`;

    try {
        const response = await askLLM(systemPrompt, userPrompt);

        console.log('--- RAW PARSE LEADS RESPONSE START ---');
        console.log(response);
        console.log('--- RAW PARSE LEADS RESPONSE END ---');
        const fs = require('fs');
        fs.appendFileSync('logs.txt', `\n--- RAW PARSE LEADS RESPONSE ---\n${response}\n---------------------------------\n`);

        // Basic cleaning to handle potential markdown wrappers
        const jsonStr = response.replace(/```json|```/g, '').trim();
        const results = JSON.parse(jsonStr);

        console.log(`--- PARSED ${results.length} LEADS SUCCESSFULLY ---`);
        return results;
    } catch (error) {
        console.error('Parsing error, attempting regex fallback:', error.message);
        return regexFallback(text);
    }
}

function regexFallback(text) {
    const lines = text.split('\n');
    const leads = [];

    // Very basic regex fallback for emails
    const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
    const phoneRegex = /\+?\d{10,15}/g;

    lines.forEach(line => {
        const emails = line.match(emailRegex);
        if (emails) {
            leads.push({
                name: line.split(emails[0])[0].trim() || 'Unknown',
                email: emails[0],
                phone: (line.match(phoneRegex) || [null])[0],
                role: null,
                company: null,
                location: null
            });
        }
    });

    return leads;
}

module.exports = { parseLeads };
