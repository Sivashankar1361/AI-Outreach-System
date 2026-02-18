const { queryLeads } = require('./database');
const fs = require('fs');

/**
 * Searches and ranks leads based on criteria using SQLite.
 * @param {Object} criteria - { industry, target_role, location }
 * @returns {Array<Object>} - Ranked leads.
 */
function searchLeads(criteria) {
    console.log('--- DB LEAD SEARCH CRITERIA ---', criteria);
    fs.appendFileSync('logs.txt', `\n--- DB LEAD SEARCH CRITERIA ---\n${JSON.stringify(criteria, null, 2)}\n----------------------------\n`);

    const leads = queryLeads(criteria);

    console.log(`--- FOUND ${leads.length} MATCHED LEADS FROM DB ---`);

    // We can still do some basic scoring here if needed, but the SQL query handles the bulk of it.
    // For now, return the leads directly or limited to top 5.
    return leads.slice(0, 5);
}

module.exports = { searchLeads };
