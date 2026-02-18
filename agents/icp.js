const { askLLM } = require('../llm');
const { searchLeads } = require('../services/searchLeads');

/**
 * Matches leads with the classification and explains why.
 * @param {Object} classification - JSON from Classification Agent.
 * @returns {Promise<Object>} - Matched leads and reasoning.
 */
async function icpAgent(classification) {
    const matchedLeads = searchLeads(classification);

    if (matchedLeads.length === 0) {
        return {
            matched_leads: [],
            reasoning: "No leads matched the specified criteria in the database."
        };
    }

    const systemPrompt = `You are an ICP (Ideal Customer Profile) Analyst. Explain why the selected leads match the business objective.
Objective: ${JSON.stringify(classification)}`;

    const userPrompt = `Leads Found: ${JSON.stringify(matchedLeads)}\n\nProvide a concise reasoning for these matches.`;

    const response = await askLLM(systemPrompt, userPrompt);

    return {
        matched_leads: matchedLeads,
        reasoning: response
    };
}

module.exports = { icpAgent };
