import { IncomingForm } from "formidable";
import { ExcelImportExtension, StudentRepository } from "../../../server/repository";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";

export const config = {
    api: {
        bodyParser: false, // Required for formidable
    },
};

export default async function handler(req, res) {

    const session = await getServerSession(req, res, authOptions);
    if (!session || !session.user) res.status(401).json("Unauthorized");

    const studentRepository = new StudentRepository(session.user);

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
                await studentRepository.importStudentsAsync(headers, records);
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