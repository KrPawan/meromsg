import { DateTimeExtension } from "./constants";
import MariaDB from "./mariadb";

class Database extends MariaDB {
    constructor(tableName, schema, user) {
        super(tableName, schema, user?.tenantId);
        this.user = user;
    }

    async singleOrDefault(filters) {
        const result = await super.singleOrDefault(filters);
        return result[0];
    }

    async fetchAsync(filters = {}, columns = []) {
        return await super.fetchAsync(filters, columns);
    }

    async fetchByQuery(query, params) {
        return await super.fetchByQuery(query, params);
    }

    async countAsync() {
        return await super.countAsync();
    }

    async insertAsync(model) {
        if (!model) throw new Error("Unable to insert null");

        this.setAuditFieldOnInsert(model);
        return await super.insertAsync(model);
    }

    async insertBulkAsync(models) {
        if (models && models.length == 0) return;
        if (!models || !Array.isArray(models)) throw new Error("Invalid data: Expected a non-empty array.");

        models.forEach(model => {
            this.setAuditFieldOnInsert(model);
        });

        return await super.insertBulkAsync(models);
    }

    async updateAsync(id, model, filters) {
        if (!id || !model) throw new Error("Unable to update null");
        this.setAuditFieldOnUpdate(model);
        return await super.updateAsync(id, model, filters);
    }

    async updateBulkAsync(models, filters) {
        if (models && models.length == 0) return;
        if (!models || !Array.isArray(models)) throw new Error("Invalid data: Expected a non-empty array.");

        models.forEach(model => {
            this.setAuditFieldOnUpdate(model);
        });

        return await super.updateBulkAsync(models, filters);
    }

    async deleteAsync(id) {
        if (!id) throw new Error("Unable to delete null");

        return await super.deleteAsync(id);
    }

    async deleteBulkByIdsAsync(ids) {
        if (ids && ids.length == 0) return;
        if (!ids || !Array.isArray(ids)) throw new Error("Invalid data: Expected a non-empty array.");

        return await super.deleteBulkByIdsAsync(ids);
    }

    async deleteBulkByFilterAsync(filters) {
        if (!filters) throw new Error("Invalid data");

        return await super.deleteBulkByFilterAsync(filters);
    }

    setAuditFieldOnInsert(model) {
        model.createdOn = DateTimeExtension.currentDateTime();
        model.updatedOn = DateTimeExtension.currentDateTime();
        if (this.user) {
            model.tenantId = this.user.tenantId;
            model.createdBy = this.user.id;
            model.updatedBy = this.user.id;
        }
    }

    setAuditFieldOnUpdate(model) {
        model.updatedOn = DateTimeExtension.currentDateTime();
        if (this.user) {
            model.updatedBy = this.user.id;
        }
    }
}

export default Database;