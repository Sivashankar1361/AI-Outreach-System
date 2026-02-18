const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

const DB_DIR = path.join(__dirname, '../data');
if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR);
}

const db = new Database(path.join(DB_DIR, 'leads.db'));

// Initialize schema
db.exec(`
    CREATE TABLE IF NOT EXISTS leads (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT,
        email TEXT,
        role TEXT,
        company TEXT,
        location TEXT,
        industry TEXT,
        source TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
`);

/**
 * Saves a list of leads to the database.
 * @param {Array<Object>} leads 
 */
function saveLeadsToDB(leads) {
    const insert = db.prepare(`
        INSERT INTO leads (name, email, role, company, location, industry, source)
        VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    const insertMany = db.transaction((leadsList) => {
        for (const lead of leadsList) {
            insert.run(
                lead.name || null,
                lead.email || null,
                lead.role || null,
                lead.company || null,
                lead.location || null,
                lead.industry || null,
                lead.source || 'Upload'
            );
        }
    });

    insertMany(leads);
}

/**
 * Searches leads based on criteria.
 * @param {Object} criteria - { industry, target_role, location }
 */
function queryLeads(criteria) {
    let sql = `SELECT * FROM leads WHERE 1=1`;
    const params = [];

    if (criteria.industry) {
        sql += ` AND (company LIKE ? OR industry LIKE ?)`;
        params.push(`%${criteria.industry}%`, `%${criteria.industry}%`);
    }

    if (criteria.target_role) {
        sql += ` AND role LIKE ?`;
        params.push(`%${criteria.target_role}%`);
    }

    if (criteria.location) {
        sql += ` AND location LIKE ?`;
        params.push(`%${criteria.location}%`);
    }

    // If no criteria, return some leads anyway
    if (params.length === 0) {
        return db.prepare(`SELECT * FROM leads LIMIT 10`).all();
    }

    return db.prepare(sql).all(params);
}

module.exports = {
    saveLeadsToDB,
    queryLeads
};
