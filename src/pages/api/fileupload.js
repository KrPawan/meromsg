import { IncomingForm } from "formidable";
import { ExcelImportExtension } from "../../../server/repository";

export const config = {
    api: {
        bodyParser: false, // Required for formidable
    },
};

export default async function handler(req, res) {
    try {
        const form = new IncomingForm();
        const [fields, files] = await new Promise((resolve, reject) => {
            form.parse(req, (err, fields, files) => {
                if (err) reject(err);
                else resolve([fields, files]);
            });
        });

        if (!files.file) {
            return res.status(400).json({ error: "No file uploaded" });
        }

        const { headers, extractedData } = await ExcelImportExtension.extractData(files.file[0]);
        res.status(200).json({ message: "File uploaded successfully" });
    } catch (error) {
        console.error("Error processing file:", error);
        res.status(500).json({ error: "Error processing file" });
    }


    // try {
    //     // switch (req.method) {
    //     //       case 'GET':
    //     //         result = await ClassRepository.getAllClassesAsync();
    //     //         break;
    //     //     case 'POST':
    //     //         result = await ClassRepository.saveClassAsync(req.body);
    //     //         break;
    //     //       case 'PUT':
    //     //         result = await ClassRepository.updateClassAsync(req.body);
    //     //         break;
    //     //       case 'DELETE':
    //     //         const { id } = req.query;
    //     //         result = await ClassRepository.deleteClassAsync(id);
    //     //         break;
    //     //     default:
    //     //         statusCode = 405;
    //     //         break;
    //     // }

    //     res.status(statusCode).json(statusCode == 405 ? { 'error': 'Method not allowed' } : result);
    // } catch (error) {
    //     console.log(error)
    //     res.status(500).json(error);
    // }
}