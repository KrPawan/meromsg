import MariaDB from "./mariadb";

class Database extends MariaDB {
    constructor(schema, user) {
        super(schema, user?.tenantId);
        if (!schema.TableName) throw new Error("Schema does not have TableName property");
        this.user = user;
    }

    async singleOrDefault(filters, columns = []) {
        const result = await super.singleOrDefault(filters, columns);
        return result && result.length > 0 ? result[0] : null;
    }

    async fetchAsync(filters = {}, columns = []) {
        return await super.fetchAsync(filters, columns);
    }

    async getAllAsync() {
        return await super.fetchAsync({});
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
        return await super.insertAsync(this.getCleanData(model));
    }

    async insertBulkAsync(models) {
        if (models && models.length == 0) return;
        if (!models || !Array.isArray(models)) throw new Error("Invalid data: Expected a non-empty array.");

        models.forEach(model => {
            this.setAuditFieldOnInsert(model);
        });

        return await super.insertBulkAsync(this.getCleanDatas(models));
    }

    async updateAsync(id, model, filters) {
        if (!id || !model) throw new Error("Unable to update null");
        this.setAuditFieldOnUpdate(model);
        return await super.updateAsync(id, this.getCleanData(model), filters);
    }

    async updateBulkAsync(models, filters) {
        if (models && models.length == 0) return;
        if (!models || !Array.isArray(models)) throw new Error("Invalid data: Expected a non-empty array.");

        models.forEach(model => {
            this.setAuditFieldOnUpdate(model);
        });

        return await super.updateBulkAsync(this.getCleanDatas(models), filters);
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

    getCleanData(data) {
        Object.keys(data).forEach(key => {
            if ((data[key] == "" || data[key] == 'undefined' || data[key] == 'null') && data[key] != 0 && data[key] != "0") {
                delete (data[key]);
            }
        })

        return data;
    }

    getCleanDatas(datas) {
        datas.forEach(data => {
            Object.keys(data).forEach(key => {
                if (data[key] == "" || data[key] == 'undefined' || data[key] == 'null') {
                    delete (data[key]);
                }
            })
        })

        return datas;
    }

    setAuditFieldOnInsert(model) {
        model.createdOn = super.currentDateTimeString();
        model.updatedOn = super.currentDateTimeString();
        if (this.user) {
            model.tenantId = this.user.tenantId;
            model.createdBy = this.user.id;
            model.updatedBy = this.user.id;
        }
    }

    setAuditFieldOnUpdate(model) {
        model.updatedOn = super.currentDateTimeString();
        if (this.user) {
            model.updatedBy = this.user.id;
        }
    }
}

export default Database;