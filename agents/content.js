const { askLLM } = require('../llm');

/**
 * Generates platform-optimized outreach content for each lead.
 * @param {Array<Object>} leads - Selected leads.
 * @param {string} platform - LinkedIn | Email | Call.
 * @param {Object} classification - Original classification.
 * @returns {Promise<Array<Object>>} - Generated messages.
 */
async function contentAgent(leads, platform, classification) {
    const messages = [];

    for (const lead of leads) {
        const systemPrompt = `You are a Content Generation Agent specializing in B2B Product Outreach. The sender is Siva Shankar.
Generate a professional B2B sales email pitching a product/software.
Strict Rules:
- NEVER use the words "collaboration", "collaborate", "partnership", or "synergy".
- Frame the outreach as: "We have a product/software that will be helpful for your company."
- Focus on how the software/product solves business problems or enhances strategic goals.
Requirement:
- Include a compelling "Subject:" line at the start.
- Formal or semi-formal body based on context.
- Professional signature with the name "Siva Shankar".

Personalize using:
Name: ${lead.name}
Company: ${lead.company}
Role: ${lead.role}
Context: ${classification.intent} in ${classification.industry}`;

        const userPrompt = `Generate the email for ${lead.name}.`;

        const response = await askLLM(systemPrompt, userPrompt);
        messages.push({
            name: lead.name,
            email: lead.email,
            platform: platform,
            content: response
        });
    }

    return messages;
}

module.exports = { contentAgent };
