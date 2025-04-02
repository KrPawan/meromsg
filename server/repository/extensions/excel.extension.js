import fs from "fs/promises";
import * as XLSX from "xlsx";

class ExcelExtension {
    async extractData(file) {
        // Read the file as a Buffer
        const data = await fs.readFile(file.filepath);

        // Parse the Excel file
        const workbook = XLSX.read(data, { type: "buffer" });

        // Get the first sheet
        const sheet = workbook.Sheets[workbook.SheetNames[0]];

        // Extract the entire sheet data as an array of arrays
        const sheetData = XLSX.utils.sheet_to_json(sheet, { header: 1 });

        // Extract the header (first row)
        const headers = sheetData[0] || [];

        // Extract records (excluding the header row)
        const records = sheetData.slice(1);

        return { headers, records };
    }

    getWorkBook(headers, records) {
        // Convert the results to a worksheet
        const ws = XLSX.utils.json_to_sheet(records);

        if (headers && headers.length) {
            // Insert custom headers at the top
            const range = XLSX.utils.decode_range(ws["!ref"]); // Get the range of the sheet
            const headerRow = range.s.r; // Get the first row of the sheet

            // Insert custom headers in the first row
            headers.forEach((header, index) => {
                const cellAddress = { r: headerRow, c: index };
                ws[XLSX.utils.encode_cell(cellAddress)] = { v: header, t: "s" }; // "s" for string type
            });
        }

        // Create a workbook and append the worksheet
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Sheet1");

        return XLSX.write(wb, { bookType: "xlsx", type: "buffer" })
    }
}

const excelImportExtensionInstance = new ExcelExtension();
export default excelImportExtensionInstance;