import Database from "../db-config/database";
import { Assignment } from "../models";

export default class AssignmentRepository {

    constructor(user) {
        this.user = user;
        this.assignmentTable = new Database(Assignment, user);
    }

    async getAssignmentByIdAsync(id) {
        return await this.assignmentTable.singleOrDefault({ 
            "id": { [Database.Operators.EQUALS]: id } 
        });
    }

    async getAssignmentByClassAsync(classId, sectionId = null) {
        let filters = { 
            "classId": { [Database.Operators.EQUALS]: classId }
        };
        
        if (sectionId) {
            filters.sectionId = { [Database.Operators.EQUALS]: sectionId };
        }

        return await this.assignmentTable.fetchAsync(filters);
    }

    async getAssignmentBySubjectAsync(classId, subjectId, sectionId = null) {
        let filters = { 
            "classId": { [Database.Operators.EQUALS]: classId },
            "subjectId": { [Database.Operators.EQUALS]: subjectId }
        };
        
        if (sectionId) {
            filters.sectionId = { [Database.Operators.EQUALS]: sectionId };
        }

        return await this.assignmentTable.fetchAsync(filters);
    }

    async getAssignmentByFacultyAsync(facultyId) {
        return await this.assignmentTable.fetchAsync({ 
            "facultyId": { [Database.Operators.EQUALS]: facultyId }
        });
    }

    async getActiveAssignmentAsync(classId, sectionId = null) {
        let filters = { 
            "classId": { [Database.Operators.EQUALS]: classId },
            "status": { [Database.Operators.EQUALS]: 'active' }
        };
        
        if (sectionId) {
            filters.sectionId = { [Database.Operators.EQUALS]: sectionId };
        }

        return await this.assignmentTable.fetchAsync(filters);
    }

    async saveAssignmentAsync(assignment) {
        assignment.facultyId = this.user.id;
        return await this.assignmentTable.insertAsync(assignment);
    }

    async updateAssignmentAsync(id, assignment) {
        return await this.assignmentTable.updateAsync(id, assignment);
    }

    async deleteAssignmentAsync(id) {
        return await this.assignmentTable.deleteByIdAsync(id);
    }

    async getAllAssignmentAsync() {
        return await this.assignmentTable.fetchAsync();
    }

    async getAssignmentByDateRangeAsync(classId, startDate, endDate, sectionId = null) {
        let filters = { 
            "classId": { [Database.Operators.EQUALS]: classId },
            "dueDate": { 
                [Database.Operators.GREATER_THAN_OR_EQUAL]: startDate,
                [Database.Operators.LESS_THAN_OR_EQUAL]: endDate
            },
        };
        
        if (sectionId) {
            filters.sectionId = { [Database.Operators.EQUALS]: sectionId };
        }

        return await this.assignmentTable.fetchAsync(filters);
    }
} 