import mysql from "mysql2";

// Create a MySQL connection pool
const pool = mysql.createPool({
    host: process.env.DB_HOST,    // Replace with your database host
    user: process.env.DB_USER,         // Replace with your MySQL username
    password: process.env.DB_PASSWORD,     // Replace with your MySQL password
    database: process.env.DB_NAME,  // Replace with your database name
    dateStrings: true,
    port: process.env.DB_PORT,
});

// Create a promise wrapper around the pool query function
const dbPool = pool.promise();

export default class MariaDB {

    constructor(schema, tenantId) {
        this.schema = schema;
        this.tenantId = tenantId;
    }

    async singleOrDefault(filters, columns = []) {
        const { columnsToFetch, whereClause, values } = this.getWhereClauseWithColumns(filters, columns);
        const result = await dbPool.query(`SELECT ${columnsToFetch} FROM ${this.schema.TableName} ${whereClause} LIMIT 1`, values);
        return result[0];
    }

    async fetchAsync(filters = {}, columns = []) {
        const { columnsToFetch, whereClause, values } = this.getWhereClauseWithColumns(filters, columns);
        const result = await dbPool.query(`SELECT ${columnsToFetch} FROM ${this.schema.TableName} ${whereClause}`, values);
        return result[0];
    }

    async fetchByQuery(query, params) {
        if (!query || !params || !Array.isArray(params)) throw new Error("Invalid argument");

        const result = await dbPool.query(query, params);
        return result[0];
    }

    async countAsync() {
        const result = await dbPool.query(`SELECT COUNT(1) as 'Count' FROM ${this.schema.TableName}`);
        return result[0][0].Count;
    }

    async insertAsync(model) {
        let keys = Object.keys(model).filter(col => col.toLowerCase() != this.schema.PrimaryKey.toLowerCase());
        let params = [];
        var columns = [];
        keys.forEach(key => {
            if (this.schema.Columns.find(col => col.toLowerCase() == key.toLowerCase())) {
                columns.push(key);
                params.push(model[key]);
            }
        })

        const parameterList = params.map(_ => "?").join(", ");
        const columnList = columns.join(", ");
        const result = await dbPool.query(`INSERT INTO ${this.schema.TableName} (${columnList}) VALUES (${parameterList})`, params);

        return result[0].insertId;
    }

    async insertBulkAsync(models) {
        if (models && models.length == 0) return;
        if (!models || !Array.isArray(models)) throw new Error("Invalid arguments");

        let columns = Object.keys(models[0]); // Get column names from first object
        columns = columns.filter(col => col.toLowerCase() !== this.schema.PrimaryKey.toLowerCase()); // Remove "id" if auto-incremented
        columns = columns.filter(col => this.schema.Columns.some(_ => _.toLowerCase() == col.toLowerCase())); // Remove unwanted columns

        let columnList = columns.join(", ");
        let parameterPlaceholders = `(${columns.map(_ => "?").join(", ")})`; // (?,?,?)
        let values = [];

        models.forEach(model => {
            let params = columns.map(col => model[col] ?? null); // Get values from each object
            values.push(params);
        });

        let query = `INSERT INTO ${this.schema.TableName} (${columnList}) VALUES ${models.map(_ => parameterPlaceholders).join(", ")}`;

        const result = await dbPool.query(query, values.flat());
        return result[0].affectedRows;
    }

    async updateAsync(id, model, filters = {}) {
        const excludeFields = ["createdBy", "createdOn", "tenantId"];
        let keys = Object.keys(model).filter(col => col.toLowerCase() != this.schema.PrimaryKey.toLowerCase() && !excludeFields.some(_ => _.toLowerCase() == col.toLowerCase()));

        if (filters && typeof filters == "object") {
            const operatorType = Object.keys(filters)[0];
            const fields = filters[operatorType];
            if (operatorType == MariaDB.Operators.INCLUDE) {
                keys = keys.filter(key => fields.some(f => f.toLowerCase() == key.toLowerCase()));
            } else if (operatorType == MariaDB.Operators.EXCLUDE) {
                keys = keys.filter(key => !fields.some(f => f.toLowerCase() == key.toLowerCase()));
            }
        }

        let params = [];
        var updateColumns = [];
        keys.forEach(key => {
            if (this.schema.Columns.find(col => col.toLowerCase() == key.toLowerCase())) {
                updateColumns.push(`${key} = ?`);
                params.push(model[key]);
            }
        })

        const { whereClause, values } = this.getWhereClause({ [this.schema.PrimaryKey]: { [MariaDB.Operators.EQUALS]: id } }, params);
        const result = await dbPool.query(`UPDATE ${this.schema.TableName} SET ${updateColumns.join(", ")} ${whereClause}`, values);

        return result[0].affectedRows;
    }

    async updateBulkAsync(models, filters) {
        if (models && models.length == 0) return;
        if (!models || !Array.isArray(models)) throw new Error("Invalid data");

        models.forEach(async model => {
            await this.updateAsync(model.id, model, filters)
        })
    }

    async deleteAsync(id) {
        const { whereClause, values } = this.getWhereClause({ [this.schema.PrimaryKey]: { [MariaDB.Operators.EQUALS]: id } });
        const result = await dbPool.query(`DELETE FROM ${this.schema.TableName} ${whereClause}`, values);
        return result[0].affectedRows;
    }

    async deleteBulkByIdsAsync(ids) {
        if (ids && ids.length == 0) return;
        if (!ids || !Array.isArray(ids)) throw new Error("Invalid argument");

        const { whereClause, values } = this.getWhereClause({ [this.schema.PrimaryKey]: { [MariaDB.Operators.IN]: ids } });
        const result = await dbPool.query(`DELETE FROM ${this.schema.TableName} ${whereClause}`, values);
        return result[0].affectedRows;
    }

    async deleteBulkByFilterAsync(filters) {
        if (!filters) throw new Error("Invalid arguments");
        const { whereClause, values } = this.getWhereClause(filters);
        const result = await dbPool.query(`DELETE FROM ${this.schema.TableName} ${whereClause}`, values);
        return result[0].affectedRows;
    }

    getWhereClauseWithColumns(filters = {}, columns = []) {
        const excludeColumns = ["tenantId", "createdBy", "createdOn", "updatedBy", "updatedOn"];
        const { whereClause, values } = this.getWhereClause(filters);
        const columnsToFetch = columns && columns.length ? columns.join(", ") :
            this.schema.Columns.filter(col => !excludeColumns.includes(col)).join(", ");

        return { columnsToFetch, whereClause, values };
    }

    getWhereClause(filters, params = []) {
        let { whereClause, values } = this.buildWhereClause(filters, params);
        if (this.tenantId) {
            whereClause += (whereClause ? " AND (tenantId = ?)" : "WHERE (tenantId = ?)")
            values.push(this.tenantId);
        }

        return { whereClause, values };
    }

    buildWhereClause(filters, values = []) {
        let whereClause = "";

        if (filters && typeof filters === "object") {
            const conditions = Object.keys(filters).map((key) => {
                if (key === MariaDB.Operators.OR || key === MariaDB.Operators.AND) {
                    // Handle logical MariaDB.Operators ($or and $and)
                    const subConditions = filters[key].map((condition) => {
                        const { whereClause: subWhere, values: subValues } = this.buildWhereClause(condition);
                        values.push(...subValues);
                        return `(${subWhere.replace("WHERE ", "")})`; // subclause should not contain where
                    });

                    return subConditions.join(` ${key === MariaDB.Operators.OR ? "OR" : "AND"} `);
                }

                if (!this.schema.Columns.find(col => col.toLowerCase() == key.toLowerCase())) {
                    throw new Error(`Invalid column ${key}`);
                }

                if (typeof filters[key] === "object") {
                    const operator = Object.keys(filters[key])[0];
                    const value = filters[key][operator];

                    switch (operator) {
                        case MariaDB.Operators.EQUALS:
                            values.push(value);
                            return `${key} = ?`;
                        case MariaDB.Operators.NOT_EQUAL:
                            values.push(value);
                            return `${key} != ?`;
                        case MariaDB.Operators.GREATER_THAN:
                            values.push(value);
                            return `${key} > ?`;
                        case MariaDB.Operators.GREATER_THAN_EQUAL_TO:
                            values.push(value);
                            return `${key} >= ?`;
                        case MariaDB.Operators.LESS_THAN:
                            values.push(value);
                            return `${key} < ?`;
                        case MariaDB.Operators.LESS_THAN_EQUAL_TO:
                            values.push(value);
                            return `${key} <= ?`;
                        case MariaDB.Operators.IN:
                            values.push(...value);
                            return `${key} IN (${value.map(() => "?").join(", ")})`;
                        case MariaDB.Operators.LIKE:
                            values.push(`%${value}%`);
                            return `${key} LIKE ?`;
                        case MariaDB.Operators.BETWEEN:
                            values.push(value[0], value[1]);
                            return `${key} BETWEEN ? AND ?`;
                        case MariaDB.Operators.IS:
                            values.push(value);
                            return `${key} IS ?`;
                        default:
                            throw new Error(`Unsupported operator: ${operator}`);
                    }
                } else {
                    values.push(filters[key]);
                    return `${key} = ?`;
                }
            });

            whereClause = conditions.length ? `WHERE (${conditions.join(" AND ")})` : "";
        }

        return { whereClause, values };
    }

    currentDateTimeString() {
        const now = new Date();

        // Format as "YYYY-MM-DD HH:mm:ss"
        const year = now.getFullYear();
        const month = String(now.getUTCMonth() + 1).padStart(2, "0");
        const day = String(now.getUTCDate()).padStart(2, "0");
        const hours = String(now.getHours()).padStart(2, "0");
        const minutes = String(now.getMinutes()).padStart(2, "0");
        const seconds = String(now.getSeconds()).padStart(2, "0");

        return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
    }

    getDateTimeString(year, month, day) {
        const now = new Date();

        // Format as "YYYY-MM-DD HH:mm:ss"
        month = String(month).padStart(2, "0");
        day = String(day).padStart(2, "0");

        return `${year}-${month}-${day}`;
    }

    getCurrentDateOnlyString() {
        const now = new Date();
        return `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;
    }

    currentDate() {
        const now = new Date();
        return { year: now.getFullYear(), month: now.getMonth() + 1, date: now.getDate(), day: now.getDay() };
    }

    getDateTime(date) {
        const now = new Date(date);
        return { year: now.getFullYear(), month: now.getMonth() + 1, date: now.getDate(), day: now.getDay() };
    }

    compareTwoDate(date1, date2) {
        date1 = new Date(date1);
        date2 = new Date(date2);
        const d1 = Date.UTC(date1.getFullYear(), date1.getMonth(), date1.getDate());
        const d2 = Date.UTC(date2.getFullYear(), date2.getMonth(), date2.getDate());
        return d1 == d2 ? 0 : (d1 > d2 ? 1 : -1);
    }

    compareFromNow(date1) {
        date1 = new Date(date1);
        const date2 = new Date();
        const d1 = Date.UTC(date1.getFullYear(), date1.getMonth(), date1.getDate());
        const d2 = Date.UTC(date2.getFullYear(), date2.getMonth(), date2.getDate());
        return d1 == d2 ? 0 : (d1 > d2 ? 1 : -1);
    }

    compareYearMonth(date1, date2) {
        const year1 = date1.getFullYear();
        const month1 = date1.getMonth(); // 0 = Jan, 11 = Dec
        const year2 = date2.getFullYear();
        const month2 = date2.getMonth();

        if (year1 === year2 && month1 === month2) {
            return 0;  // same year & month
        } else if (year1 > year2 || (year1 === year2 && month1 > month2)) {
            return 1;  // date1 is later
        } else {
            return -1; // date1 is earlier
        }
    }

    static Operators = {
        OR: "$or",
        AND: "$and",
        EQUALS: "$eq",
        NOT_EQUAL: "$ne",
        GREATER_THAN: "$gt",
        GREATER_THAN_EQUAL_TO: "$gte",
        LESS_THAN: "$lt",
        LESS_THAN_EQUAL_TO: "$lte",
        IN: "$in",
        LIKE: "$like",
        BETWEEN: "$between",
        IS: "$is",
        INCLUDE: "include",
        EXCLUDE: "exclude",
    }
}