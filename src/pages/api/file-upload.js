import { withAuthMiddleware } from "@/lib/auth-middleware";
import { IncomingForm } from "formidable";
import fs from 'fs';
import path from "path";
import { ExcelImportExtension, StudentRepository, UserRepository } from "../../../server/repository";

export const config = {
    api: {
        bodyParser: false, // Required for formidable
    },
};

const handler = async (req, res, token) => {
    const studentRepository = new StudentRepository(token);
    const userRepository = new UserRepository(token);
    const { classId, sectionId, action, type, id } = req.query;

    switch (req.method) {
        case "GET":
            const allStudents = await studentRepository.getAllStudentExportableDataAsync(classId);
            const workbook = ExcelImportExtension.getWorkBook(
                ['First Name', 'Last Name', 'Class Id', 'Section Id', 'Date of birth', 'Emergency contact', 'Current Address', 'Permanent Address']
                , allStudents);

            // Set headers to prompt download and specify Excel file
            res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
            res.setHeader('Content-Disposition', 'attachment; filename=exported_data.xlsx');

            // Send the file as a binary stream
            res.status(200).send(workbook);
            break;
        case "POST":
            if (action == 'studentimport') {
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
                await studentRepository.importStudentsAsync(files.file[0].originalFilename, classId, sectionId, headers, records);
                return { message: "File uploaded successfully" };
            } else if (action == 'profileimage') {
                const uploadDir = path.join(process.cwd(), 'public', 'profile-images');
                if (!fs.existsSync(uploadDir)) {
                    fs.mkdirSync(uploadDir, { recursive: true });
                }

                const form = new IncomingForm({ multiples: false, keepExtensions: true, uploadDir: uploadDir });

                const files = await new Promise((resolve, reject) => {
                    form.parse(req, (err, fields, files) => {
                        if (err) reject(err);
                        else resolve(files);
                    });
                })

                const file = files.file;
                const filePath = path.join('/profile-images', path.basename(file[0].filepath));

                if (type == 'user')
                    await userRepository.updateProfilePictureAsync(id, filePath);
                else if (type == 'student')
                    await studentRepository.updateProfilePictureAsync(id, filePath);

                return { message: 'File uploaded', imageUrl: filePath };
            } else if (action == 'orglogo') {
                const uploadDir = path.join(process.cwd(), 'public', 'org-logo');
                if (!fs.existsSync(uploadDir)) {
                    fs.mkdirSync(uploadDir, { recursive: true });
                }

                const form = new IncomingForm({ multiples: false, keepExtensions: true, uploadDir: uploadDir });

                const files = await new Promise((resolve, reject) => {
                    form.parse(req, (err, fields, files) => {
                        if (err) reject(err);
                        else resolve(files);
                    });
                })

                const file = files.file;
                const filePath = path.join('/org-logo', path.basename(file[0].filepath));
                return { message: 'File uploaded', imageUrl: filePath };
            }

            break;
        default:
            res.status(405).json('Method not allowed');
    }
}

export default withAuthMiddleware(handler);
