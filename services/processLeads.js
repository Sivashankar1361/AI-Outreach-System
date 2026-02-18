const fs = require('fs');
const pdf = require('pdf-parse');
const Tesseract = require('tesseract.js');
const { parseLeads } = require('./parseLeads');
const { saveLeadsToExcel } = require('./saveExcel');
const { processExcelFile } = require('./processExcel');
const path = require('path');

/**
 * Processes a file (PDF/Excel): extracts/reads leads and saves to Excel.
 * @param {string} filePath - Path to the file on disk (temp multer path).
 * @param {string} originalName - Original filename to detect extension.
 */
async function processLeadsFile(filePath, originalName) {
    const ext = path.extname(originalName || filePath).toLowerCase();

    // Support Excel and CSV directly
    if (ext === '.xlsx' || ext === '.xls' || ext === '.csv') {
        console.log(`Detected Excel/CSV file: ${ext}`);
        return processExcelFile(filePath);
    }

    const dataBuffer = fs.readFileSync(filePath);
    let text = '';

    try {
        // Step 1: Try pdf-parse
        try {
            const data = await pdf(dataBuffer);
            text = data.text;
        } catch (pdfError) {
            console.error('pdf-parse failed:', pdfError.message);
        }

        // Step 2: Fallback to pdf2json if pdf-parse failed or returned little text
        if (!text || text.trim().length < 100) {
            console.log('Attempting fallback with pdf2json...');
            const PDFParser = require('pdf2json');
            const pdfParser = new PDFParser(null, 1); // 1 = text only

            const p2jText = await new Promise((resolve, reject) => {
                pdfParser.on("pdfParser_dataError", errData => reject(errData.parserError));
                pdfParser.on("pdfParser_dataReady", pdfData => {
                    resolve(pdfParser.getRawTextContent());
                });
                pdfParser.loadPDF(filePath);
            }).catch(err => {
                console.error('pdf2json fallback failed:', err);
                return null;
            });

            if (p2jText) text = p2jText;
        }

        // Step 3: Validation
        if (!text || text.trim().length === 0) {
            throw new Error('No text could be extracted from the PDF using available parsers.');
        }

        console.log('--- EXTRACTED PDF TEXT START ---');
        console.log(text);
        console.log('--- EXTRACTED PDF TEXT END ---');
        fs.appendFileSync('logs.txt', `\n--- EXTRACTED PDF TEXT ---\n${text}\n--------------------------\n`);

        // Step 4: Parse Leads
        const leads = await parseLeads(text);
        if (leads && leads.length > 0) {
            const { saveLeadsToDB } = require('./database');
            saveLeadsToDB(leads);
        }
        return leads.length;

    } catch (error) {
        console.error('Process Leads Error:', error.message);
        throw error;
    }
}

module.exports = { processLeadsFile };
