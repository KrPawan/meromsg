import dotenv from "dotenv";
import { Pool } from "pg";

dotenv.config();

const dbPool = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT,
});

// ################# NOT IN USE #################
export default class PostgreSQLDB {

    constructor(TableName) {
        this.TableName = TableName.toUpperCase();
    }

    async FetchAsync() {
        const result = await dbPool.query(`SELECT * FROM ${this.TableName}`);
        return result.rows;
    }

    async FetchByKey(key, value) {
        if (!key || !value) {
            throw new Error("Invalid argument");
        }

        const result = await dbPool.query(`SELECT * FROM ${this.TableName} WHERE ${key} = $1`, [value]);
        return result.rows;
    }

    async FetchByQuery(query, params) {
        if (!query || !params || !Array.isArray(params)) {
            throw new Error("Invalid argument");
        }

        const result = await dbPool.query(query, params);
        return result.rows;
    }

    async FetchColumnsAsync(columns) {
        if (!Array.isArray(columns)) {
            throw new Error("Invalid argument");
        }

        columns = columns.join(", ").toUpperCase();
        const result = await dbPool.query(`SELECT ${columns} FROM ${this.TableName}`);
        return result.rows;
    }

    async CountAsync() {
        const result = await dbPool.query(`SELECT COUNT(1) FROM ${this.TableName}`);
        return result.rows[0].count;
    }

    async InsertAsync(model) {
        let columns = Object.keys(model);
        columns = columns.filter(col => col.toLowerCase() != "id");
        let params = [];
        var columnList = "";
        var parameterList = "";
        const columnCount = columns.length;
        for (let index = 0; index < columnCount; index++) {
            columnList += `${columns[index]}`;
            parameterList += `$${index + 1}`;

            if (index != columnCount - 1) { // Not the last element
                columnList += `, `;
                parameterList += `, `;
            }

            params.push(model[columns[index]]);
        }

        columnList = columnList.toUpperCase();
        const result = await dbPool.query(
            `INSERT INTO ${this.TableName} (${columnList}) VALUES (${parameterList})`,
            params
        );

        return result.rowCount;
    }

    async UpdateAsync(id, model) {
        let columns = Object.keys(model);
        const primaryKey = "id";
        if (!primaryKey) {
            throw new Error("Invalid primary key");
        }

        columns = columns.filter(col => col.toLowerCase() != "id");
        let params = [];
        var parameterList = "";
        const columnCount = columns.length;
        for (let index = 0; index < columnCount; index++) {
            parameterList += `${columns[index].toUpperCase()} = $${index + 1}`;

            if (index != columnCount - 1) { // Not the last element
                parameterList += `, `;
            }

            params.push(model[columns[index]]);
        }

        params.push(...[id]); // Merge two arrays into one
        const result = await dbPool.query(
            `UPDATE ${this.TableName} SET ${parameterList} WHERE ${primaryKey} = $${params.length}`,
            params
        );

        return result.rowCount;
    }

    async DeleteAsync(id) {
        const primaryKey = "id";
        const result = await dbPool.query(`DELETE FROM ${this.TableName} WHERE ${primaryKey} = $1`, [id]);
        return result.rowCount;
    }
}