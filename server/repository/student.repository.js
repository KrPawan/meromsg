import Database from "../db-config/database";
import { AccountStatus, AccountVerificationActionType, ClassStudentView, ExcelImportRequest, InvitationStatus, Guardian, Student, StudentClassMapping, UserType } from "../models";
import { EmailSenderService, Templates, WebhookService } from "../services";
import AccountVerificationRepository from "./account-verification.repository";
import NumberConfigurationRepository from "./number-configuration.repository";

export default class StudentRepository {

    constructor(user) {
        this.studentTable = new Database(Student, user);
        this.guardianTable = new Database(Guardian, user);
        this.studentClassMappingTable = new Database(StudentClassMapping, user);
        this.classStudentView = new Database(ClassStudentView, user);
        this.excelImportRequestTable = new Database(ExcelImportRequest, user);
        this.numberConfigurationRepository = new NumberConfigurationRepository(user);
        this.emailSenderService = new EmailSenderService(user);
        this.accountVerificationRepository = new AccountVerificationRepository(user);
        this.webhookService = new WebhookService(user);
    }

    async getOnlyStudentAsync(id) {
        return await this.classStudentView.singleOrDefault({ "id": { [Database.Operators.EQUALS]: id } });
    }

    async getStudentAsync(id) {
        let student = await this.classStudentView.singleOrDefault({ "id": { [Database.Operators.EQUALS]: id } });
        if (student.parentId) {
            student.parent = await this.guardianTable.singleOrDefault({ "id": { [Database.Operators.EQUALS]: student.parentId } });
        }

        return student;
    }

    async getStudentByParentIdAsync(parentId) {
        let students = await this.classStudentView.fetchAsync({ "parentId": { [Database.Operators.EQUALS]: parentId } });
        const parent = await this.guardianTable.singleOrDefault({ "id": { [Database.Operators.EQUALS]: students.parentId } });

        students.forEach(student => {
            student.parent = parent;
        });

        return students;
    }

    async getAllStudentAsync(queryParams) {
        let filters = {};
        const keys = Object.keys(queryParams);
        if (keys && keys.length) {
            Object.keys(queryParams).forEach(q => {
                filters[q] = { [Database.Operators.EQUALS]: queryParams[q] };
            })
        }

        return await this.classStudentView.fetchAsync(filters);
    }

    async getAllStudentExportableDataAsync(classId) {
        return await this.classStudentView.fetchAsync({ "classId": { [Database.Operators.EQUALS]: classId } }, ["firstName", "lastName", "classId", "sectionId", "dateOfBirth", "emergencyContact", "currentAddress", "permanentAddress"]);
    }

    async saveStudentAsync(student) {
        const currentDate = this.studentTable.currentDate();
        const rollNumberConfiguration = await this.numberConfigurationRepository.getRollNumberConfigurationAsync(student.classId);

        student.regNo = this.numberConfigurationRepository.getNextRollNumberFromConfiguration(rollNumberConfiguration);
        student.admissionNumber = (new Date()).getFullYear() + '' + student.regNo;

        // Only set default billingStartDate if not provided by user
        if (!student.billingStartDate) {
            student.billingStartDate = this.studentTable.getDateTimeString(currentDate.year, currentDate.month + 1, 1);
        }

        rollNumberConfiguration.lastUsedNumber += 1;

        if (!student.parentId && student.parent) {
            student.parentId = await this.guardianTable.insertAsync(student.parent);
            if (student.parent.email && (!student.parent.accountStatus || student.parent.accountStatus != AccountStatus.ACTIVE) && student.parent.invitationStatus == InvitationStatus.INVITED) {
                const identifier = await this.accountVerificationRepository.saveAccountVerificationRequestAsync(student.parentId, UserType.GUARDIAN, 24, AccountVerificationActionType.INVITATION);
                const replacableTokens = {
                    RecipientName: student.parent.firstName,
                    RegistrationLink: `${process.env.PORTAL_URL}/user-registration?registrationKey=${identifier}`,
                }
                await this.emailSenderService.sendEmailAsync(student.parent.email, "Invitation", Templates.INVITATION, replacableTokens);
            }
        }

        await this.numberConfigurationRepository.updateLastUsedRollNumberAsync(rollNumberConfiguration.id, rollNumberConfiguration);

        student.id = await this.studentTable.insertAsync(student);
        await this.saveStudentClassMapping([student], student.classId, student.sectionId);

        // Send webhook to PHP application
        try {
            const savedStudent = await this.getStudentAsync(student.id);
            const classData = await this.getClassDataAsync(student.classId, student.sectionId);
            await this.webhookService.sendStudentCreated(savedStudent, savedStudent.parent, classData);
        } catch (error) {
            console.error('Failed to send student creation webhook:', error);
            // Don't throw error to avoid breaking the main flow
        }

        return student.id;
    }

    async updateStudentAsync(id, student) {
        if (student.parent && Object.keys(student.parent).length > 0) {
            if (student.parentId) {
                await this.guardianTable.updateAsync(student.parentId, student.parent);
            } else {
                student.parentId = await this.guardianTable.insertAsync(student.parent);
            }

            if (student.parent.email && (!student.parent.accountStatus || student.parent.accountStatus != AccountStatus.ACTIVE) && student.parent.invitationStatus == InvitationStatus.INVITED) {
                const identifier = await this.accountVerificationRepository.saveAccountVerificationRequestAsync(student.parentId, UserType.GUARDIAN, 24, AccountVerificationActionType.INVITATION);
                const replacableTokens = {
                    RecipientName: student.parent.firstName,
                    RegistrationLink: `${process.env.PORTAL_URL}/user-registration?registrationKey=${identifier}`,
                }
                await this.emailSenderService.sendEmailAsync(student.parent.email, "Invitation", Templates.INVITATION, replacableTokens);
            }
        }

        const result = await this.studentTable.updateAsync(id, student);

        // Send webhook to PHP application
        try {
            const updatedStudent = await this.getStudentAsync(id);
            const classData = await this.getClassDataAsync(updatedStudent.classId, updatedStudent.sectionId);
            await this.webhookService.sendStudentUpdated(updatedStudent, updatedStudent.parent, classData);
        } catch (error) {
            console.error('Failed to send student update webhook:', error);
            // Don't throw error to avoid breaking the main flow
        }

        return result;
    }

    async updateStudentPropertiesAsync(id, properties) {
        await this.studentTable.updateAsync(id, properties);
    }

    async deleteStudentAsync(id) {
        // Send webhook to PHP application before deletion
        try {
            await this.webhookService.sendStudentDeleted(id);
        } catch (error) {
            console.error('Failed to send student deletion webhook:', error);
            // Don't throw error to avoid breaking the main flow
        }

        return await this.studentTable.deleteAsync(id);
    }

    async updateProfilePictureAsync(studentId, imageUrl) {
        const updatedUser = {
            imageUrl: imageUrl
        }

        this.studentTable.updateAsync(studentId, updatedUser);
    }

    async saveStudentClassMapping(students, classId, sectionId) {
        let studentClassMappings = [];
        students.forEach(student => {
            studentClassMappings.push({
                studentId: student.id,
                classId: classId,
                sectionId: sectionId,
            })
        })

        await this.studentClassMappingTable.insertBulkAsync(studentClassMappings);
    }

    async importStudentsAsync(fileName, classId, sectionId, headers, records) {
        const excelImportRequest = {
            fileName: fileName,
            importType: "student",
            headers: JSON.stringify(headers),
            records: JSON.stringify(records),
            status: 'processing',
        }

        const batchId = await this.excelImportRequestTable.insertAsync(excelImportRequest);
        const rollNumberConfiguration = await this.numberConfigurationRepository.getRollNumberConfigurationAsync(classId);

        const students = this.getStudentsData(batchId, headers, records, rollNumberConfiguration);
        await this.numberConfigurationRepository.updateLastUsedRollNumberAsync(rollNumberConfiguration.id, rollNumberConfiguration);
        await this.studentTable.insertBulkAsync(students);
        const studentData = await this.studentTable.fetchAsync({ "importBatchId": { [Database.Operators.EQUALS]: batchId } }, ["id"]);
        await this.saveStudentClassMapping(studentData, classId, sectionId);
        await this.excelImportRequestTable.updateAsync(batchId, { status: 'completed' });
        return true;
    }

    getStudentsData(batchId, headers, records, rollNumberConfiguration) {
        let students = [];
        const currentDate = this.studentTable.currentDate();
        const billingStartDate = this.studentTable.getDateTimeString(currentDate.year, currentDate.month + 1, 1);

        records.forEach(record => {
            const lastUsedRegNo = this.numberConfigurationRepository.getNextRollNumberFromConfiguration(rollNumberConfiguration);
            let student = {
                importBatchId: batchId,
                regNo: lastUsedRegNo,
                admissionNumber: currentDate.year + '' + lastUsedRegNo,
                billingStartDate: billingStartDate
            };

            rollNumberConfiguration.lastUsedNumber += 1;

            headers.forEach(headerName => {
                const mapping = Student.ImportMapping.find(mapping => mapping.headerName == headerName);
                student[mapping.columnName] = record[mapping.index];
            });

            students.push(student);
        });

        return students;
    }

    async getGuardianByEmailAsync(email) {
        return await this.guardianTable.fetchAsync({ "email": { [Database.Operators.EQUALS]: email } });
    }

    async getClassDataAsync(classId, sectionId) {
        try {
            // You may need to import and use the Class repository here
            // For now, returning basic class data
            return {
                id: classId,
                name: `Class ${classId}`,
                sectionId: sectionId,
                sectionName: sectionId ? `Section ${sectionId}` : null
            };
        } catch (error) {
            console.error('Error getting class data:', error);
            return null;
        }
    }

    async promoteStudents(classId, targetClassId, targetSectionId, studentIds) {
        // Get all students in the current class or only selected ones
        let students;
        if (studentIds && studentIds.length > 0) {
            students = await this.classStudentView.fetchAsync({ "id": { [Database.Operators.IN]: studentIds } });
        } else {
            students = await this.classStudentView.fetchAsync({ "classId": { [Database.Operators.EQUALS]: classId } });
        }
        if (!students.length) return 0;
        // Remove old mappings and add new ones
        const ids = students.map(s => s.id);
        await this.studentClassMappingTable.deleteBulkByFilterAsync({ studentId: { [Database.Operators.IN]: ids } });
        const newMappings = ids.map(studentId => ({ studentId, classId: targetClassId, sectionId: targetSectionId }));
        await this.studentClassMappingTable.insertBulkAsync(newMappings);
        return ids.length;
    }
}
