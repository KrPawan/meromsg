import Database from "../db-config/database";
import MariaDB from "../db-config/mariadb";
import { CalendarConfig } from "../models/calendar-config.model";

export default class CalendarConfigRepository {
    constructor(user) {
        this.calendarConfigTable = new Database(CalendarConfig, user);
        this.user = user;
    }

    async getConfigAsync() {
        try {
            const tenantId = this.user?.tenantId || 'default';
            const result = await this.calendarConfigTable.singleOrDefault({ 
                "tenantId": { [MariaDB.Operators.EQUALS]: tenantId } 
            });
            return result;
        } catch (error) {
            throw error;
        }
    }

    async saveOrUpdateConfigAsync(config, user) {
        try {
            const tenantId = this.user?.tenantId || 'default';
            
            let existing = await this.calendarConfigTable.singleOrDefault({ 
                "tenantId": { [MariaDB.Operators.EQUALS]: tenantId } 
            });
            
            if (existing) {
                return await this.calendarConfigTable.updateAsync(existing.id, { 
                    calendarType: config.calendarType,
                    isActive: config.isActive,
                    updatedBy: user.id
                });
            } else {
                return await this.calendarConfigTable.insertAsync({ 
                    calendarType: config.calendarType,
                    isActive: config.isActive,
                    createdBy: user.id
                });
            }
        } catch (error) {
            throw error;
        }
    }

    async getAllConfigsAsync() {
        try {
            return await this.calendarConfigTable.getAllAsync();
        } catch (error) {
            throw error;
        }
    }

    async deleteConfigAsync(id) {
        try {
            return await this.calendarConfigTable.deleteAsync(id);
        } catch (error) {
            throw error;
        }
    }
} 