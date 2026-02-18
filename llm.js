const axios = require('axios');
require('dotenv').config();

const LM_STUDIO_URL = process.env.LM_STUDIO_URL || 'http://localhost:1234/v1/chat/completions';
const MODEL = process.env.LLM_MODEL || 'qwen2.5-coder-7b-instruct';

/**
 * Sends a prompt to the local LLM via LM Studio.
 * @param {string} systemPrompt - Instructions for the AI.
 * @param {string} userPrompt - The user's input/request.
 * @returns {Promise<string>} - The AI's response content.
 */
async function askLLM(systemPrompt, userPrompt) {
    try {
        const response = await axios.post(LM_STUDIO_URL, {
            model: MODEL,
            messages: [
                { role: 'system', content: systemPrompt },
                { role: 'user', content: userPrompt }
            ],
            temperature: 0.7
        });

        if (response.data && response.data.choices && response.data.choices.length > 0) {
            return response.data.choices[0].message.content;
        } else {
            throw new Error('Invalid response from LLM');
        }
    } catch (error) {
        console.error('LLM API Error:', error.message);
        throw error;
    }
}

module.exports = { askLLM };
