const XLSX = require('xlsx');
const { saveLeadsToExcel } = require('./saveExcel');

/**
 * Processes an uploaded Excel file and saves its content to the main database.
 * @param {string} filePath - Path to the uploaded Excel/CSV file.
 * @returns {number} - Number of leads processed.
 */
function processExcelFile(filePath) {
    try {
        const workbook = XLSX.readFile(filePath);
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];

        // Convert to JSON
        const rawLeads = XLSX.utils.sheet_to_json(worksheet);

        if (!rawLeads || rawLeads.length === 0) return 0;

        // Map fields to standard format if needed (simple heuristic)
        const normalizedLeads = rawLeads.map(lead => ({
            name: lead.name || lead.Name || lead.FullName || lead.contact || 'Unknown',
            email: lead.email || lead.Email || lead.EmailAddress || null,
            phone: lead.phone || lead.Phone || lead.PhoneNumber || lead.mobile || null,
            role: lead.role || lead.Role || lead.Title || lead.Designation || null,
            company: lead.company || lead.Company || lead.Organization || null,
            location: lead.location || lead.Location || lead.City || lead.Address || null
        }));

        const { saveLeadsToDB } = require('./database');
        saveLeadsToDB(normalizedLeads);
        return normalizedLeads.length;
    } catch (error) {
        console.error('Process Excel Error:', error.message);
        throw error;
    }
}

module.exports = { processExcelFile };
