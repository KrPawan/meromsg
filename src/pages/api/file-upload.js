import { withAuthMiddleware } from "@/lib/auth-middleware";
import { IncomingForm } from "formidable";
import { ExcelImportExtension, StudentRepository } from "../../../server/repository";

export const config = {
    api: {
        bodyParser: false, // Required for formidable
    },
};

const handler = async (req, res, token) => {
    const studentRepository = new StudentRepository(token);

    switch (req.method) {
        case "GET":
            const allStudents = await studentRepository.getAllStudentExportableDataAsync();
            const workbook = ExcelImportExtension.getWorkBook(
                ['First Name', 'Last Name', 'Class Id', 'Section Id', 'Date of birth', 'Parent name', 'Local guardian', 'Emergency contact', 'Current Address', 'Permanent Address']
                , allStudents);

            // Set headers to prompt download and specify Excel file
            res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
            res.setHeader('Content-Disposition', 'attachment; filename=exported_data.xlsx');

            // Send the file as a binary stream
            res.status(200).send(workbook);
            break;
        case "POST":
            try {
                const { classId, sectionId } = req.query;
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

                const { headers, records } = await ExcelImportExtension.extractData(files.file[0]);
                await studentRepository.importStudentsAsync(classId, sectionId, headers, records);
                res.status(200).json({ message: "File uploaded successfully" });
            } catch (error) {
                console.error("Error processing file:", error);
                res.status(500).json({ error: "Error processing file" });
            }
            break;
        default:
            res.status(405).json('Method not allowed');
    }
}

export default withAuthMiddleware(handler);
