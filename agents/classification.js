const { askLLM } = require('../llm');

/**
 * Classifies business text into structured JSON.
 * @param {string} businessContext - The business objective text.
 * @returns {Promise<Object>} - Classification JSON.
 */
async function classificationAgent(businessContext) {
    const systemPrompt = `You are a B2B Classification Agent. Your goal is to analyze the business objective and extract key parameters for lead matching.
Extract the following into a valid JSON object:
- industry: The target industry (e.g., Tech, Healthcare, Finance). If not explicitly mentioned, infer it or use null.
- target_role: The seniority or job title of the person we want to reach (e.g., CTO, HR Manager, Recruiter). Use null if unknown.
- location: The geographic area (e.g., California, USA, London). Use null if unknown.
- urgency: Determine if the request is High, Medium, or Low urgency. Default to Medium if unclear.
- intent: Categorize as Sales, Networking, or Partnership. 
  IMPORTANT: Default to "Sales" unless the user explicitly asks for "Partnership". Do not assume a partnership approach if the user just provides a role and location.

Example Input: "HR from india"
Target Role: "HR", Location: "india", Intent: "Sales"

IMPORTANT: Return ONLY the JSON object. Do not include any other text or explanation.`;

    const userPrompt = `Classify this business objective: ${businessContext}`;

    const response = await askLLM(systemPrompt, userPrompt);

    console.log('--- CLASSIFICATION RAW RESPONSE START ---');
    console.log(response);
    console.log('--- CLASSIFICATION RAW RESPONSE END ---');
    const fs = require('fs');
    fs.appendFileSync('logs.txt', `\n--- CLASSIFICATION RAW RESPONSE ---\n${response}\n--------------------------\n`);

    const jsonStr = response.replace(/```json|```/g, '').trim();
    return JSON.parse(jsonStr);
}

module.exports = { classificationAgent };
