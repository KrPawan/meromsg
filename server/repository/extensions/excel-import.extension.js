import * as XLSX from "xlsx";
import fs from "fs/promises";

class ExcelImportExtension {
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
}

const excelImportExtensionInstance = new ExcelImportExtension();
export default excelImportExtensionInstance;