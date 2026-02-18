const XLSX = require('xlsx');
const fs = require('fs');
const path = require('path');

const EXCEL_PATH = path.join(__dirname, '../data/leads.xlsx');

/**
 * Saves leads to the Excel database.
 * @param {Array<Object>} leads - Array of lead objects.
 */
function saveLeadsToExcel(leads) {
    let workbook;
    let worksheet;
    const headers = ['name', 'email', 'phone', 'role', 'company', 'location'];

    if (fs.existsSync(EXCEL_PATH)) {
        workbook = XLSX.readFile(EXCEL_PATH);
        worksheet = workbook.Sheets[workbook.SheetNames[0]];
        const existingData = XLSX.utils.sheet_to_json(worksheet);
        const updatedData = [...existingData, ...leads];
        worksheet = XLSX.utils.json_to_sheet(updatedData, { header: headers });
        workbook.Sheets[workbook.SheetNames[0]] = worksheet;
    } else {
        workbook = XLSX.utils.book_new();
        worksheet = XLSX.utils.json_to_sheet(leads, { header: headers });
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Leads');
    }

    XLSX.writeFile(workbook, EXCEL_PATH);
}

module.exports = { saveLeadsToExcel };
