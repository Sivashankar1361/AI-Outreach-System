const { askLLM } = require('../llm');

/**
 * Decides best contact platform based on urgency and context.
 * @param {Object} classification - Classification JSON.
 * @returns {Promise<string>} - LinkedIn | Email | Call
 */
async function decisionAgent(classification) {
    const systemPrompt = `You are a Channel Decision Agent. The system is restricted to EMAIL ONLY outreach.
Your task is to confirm that the platform is "Email" and provide a brief strategy on why email is effective for this specific business context.

Context:
Urgency: ${classification.urgency}
Intent: ${classification.intent}
Industry: ${classification.industry}

Return ONLY the word: Email
Followed by a brief strategy explanation on a new line.`;

    const userPrompt = `Decide the best platform for this outreach: ${JSON.stringify(classification)}`;

    const response = await askLLM(systemPrompt, userPrompt);
    const lines = response.split('\n');
    const platform = lines[0].trim();
    const explanation = lines.slice(1).join('\n').trim();

    return { platform, explanation };
}

module.exports = { decisionAgent };
