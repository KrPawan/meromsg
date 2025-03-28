import mysql from 'mysql2';
import Constants from './constants';

// Create a MySQL connection pool
const pool = mysql.createPool({
  host: process.env.DB_HOST,    // Replace with your database host
  user: process.env.DB_USER,         // Replace with your MySQL username
  password: process.env.DB_PASSWORD,     // Replace with your MySQL password
  database: process.env.DB_NAME,  // Replace with your database name
});

// Create a promise wrapper around the pool query function
const dbPool = pool.promise();

export default class MariaDB {

  constructor(tableName, model) {
    this.TableName = tableName;
    this.Model = model;
  }

  async singleOrDefault(filters) {
    const { whereClause, values } = this.buildWhereClause(filters);
    const result = await dbPool.query(`SELECT TOP 1 * FROM ${this.TableName} ${whereClause}`, values);
    return result[0];
  }

  async fetchAsync(filters) {
    const { whereClause, values } = this.buildWhereClause(filters);
    const result = await dbPool.query(`SELECT * FROM ${this.TableName} ${whereClause}`, values);
    return result[0];
  }

  async fetchByQuery(query, params) {
    if (!query || !params || !Array.isArray(params)) throw new Error('Invalid argument');

    const result = await dbPool.query(query, params);
    return result[0];
  }

  async countAsync() {
    const result = await dbPool.query(`SELECT COUNT(1) as 'Count' FROM ${this.TableName}`);
    return result[0][0].Count;
  }

  async insertAsync(model) {
    let keys = Object.keys(model).filter(col => col.toLowerCase() != this.Model.PrimaryKey);
    let params = [];
    var columns = [];
    keys.forEach(key => {
      if (this.Model.Columns.find(col => col.toLowerCase() == key.toLowerCase())) {
        columns.push(key);
        params.push(model[key]);
      }
    })

    const parameterList = params.map(_ => '?').join(", ");
    const columnList = columns.join(", ");
    const result = await dbPool.query(`INSERT INTO ${this.TableName} (${columnList}) VALUES (${parameterList})`, params);

    return result[0].insertId;
  }

  async insertBulkAsync(models) {
    if (models && models.length == 0) return;
    if (!models || !Array.isArray(models)) throw new Error("Invalid arguments");

    let columns = Object.keys(models[0]); // Get column names from first object
    columns = columns.filter(col => col.toLowerCase() !== this.Model.Columns.PrimaryKey); // Remove 'id' if auto-incremented
    columns = columns.filter(col => this.Model.Columns.some(_ => _.toLowerCase() == col.toLowerCase())); // Remove unwanted columns

    let columnList = columns.join(", ");
    let parameterPlaceholders = `(${columns.map(_ => "?").join(", ")})`; // (?,?,?)
    let values = [];

    models.forEach(model => {
      let params = columns.map(col => model[col] ?? null); // Get values from each object
      values.push(params);
    });

    let query = `INSERT INTO ${this.TableName} (${columnList}) VALUES ${models.map(_ => parameterPlaceholders).join(", ")}`;

    const result = await dbPool.query(query, values.flat());
    return result[0].affectedRows;
  }


  async updateAsync(id, model) {
    let keys = Object.keys(model).filter(col => col.toLowerCase() != this.Model.PrimaryKey);

    let params = [];
    var updateColumns = [];
    keys.forEach(key => {
      if (this.Model.Columns.find(col => col.toLowerCase() == key.toLowerCase())) {
        updateColumns.push(`${key} = ?`);
        params.push(model[key]);
      }
    })

    params.push(...[id]); // Merge two arrays into one
    const result = await dbPool.query(
      `UPDATE ${this.TableName} SET ${updateColumns.join(", ")} WHERE ${this.Model.PrimaryKey} = ?`,
      params
    );

    return result[0].affectedRows;
  }

  async updateBulkAsync(models) {
    if (models && models.length == 0) return;
    if (!models || !Array.isArray(models)) throw new Error('Invalid data');

    models.forEach(async model => {
      await this.updateAsync(model.id, model)
    })
  }

  async deleteAsync(id) {
    const result = await dbPool.query(`DELETE FROM ${this.TableName} WHERE ${this.Model.PrimaryKey} = ?`, [id]);
    return result[0].affectedRows;
  }

  async deleteBulkAsync(ids) {
    if (ids && ids.length == 0) return;
    if (!ids || !Array.isArray(ids)) throw new Error("Invalid argument");

    const result = await dbPool.query(`DELETE FROM ${this.TableName} WHERE ${this.Model.PrimaryKey} IN (?)`, ids);
    return result[0].affectedRows;
  }

  buildWhereClause(filters, values = []) {
    let whereClause = "";

    if (filters && typeof filters === "object") {
      const conditions = Object.keys(filters).map((key) => {
        if (key === Constants.OR || key === Constants.AND) {
          // Handle logical operators ($or and $and)
          const subConditions = filters[key].map((condition) => {
            const { whereClause: subWhere, values: subValues } = this.buildWhereClause(condition);
            values.push(...subValues);
            return `(${subWhere.replace('WHERE ', '')})`; // subclause should not contain where
          });

          return subConditions.join(` ${key === Constants.OR ? "OR" : "AND"} `);
        }

        if (!this.Model.Columns.find(col => col.toLowerCase() == key.toLowerCase())) {
          throw new Error(`Invalid column ${key}`);
        }

        if (typeof filters[key] === "object") {
          const operator = Object.keys(filters[key])[0];
          const value = filters[key][operator];

          switch (operator) {
            case Constants.EQUALS:
              values.push(value);
              return `${key} = ?`;
            case Constants.NOT_EQUAL:
              values.push(value);
              return `${key} != ?`;
            case Constants.GREATER_THAN:
              values.push(value);
              return `${key} > ?`;
            case Constants.GREATER_THAN_EQUAL_TO:
              values.push(value);
              return `${key} >= ?`;
            case Constants.LESS_THAN:
              values.push(value);
              return `${key} < ?`;
            case Constants.LESS_THAN_EQUAL_TO:
              values.push(value);
              return `${key} <= ?`;
            case Constants.IN:
              values.push(...value);
              return `${key} IN (${value.map(() => "?").join(", ")})`;
            case Constants.LIKE:
              values.push(`%${value}%`);
              return `${key} LIKE ?`;
            case Constants.BETWEEN:
              values.push(value[0], value[1]);
              return `${key} BETWEEN ? AND ?`;
            default:
              throw new Error(`Unsupported operator: ${operator}`);
          }
        } else {
          values.push(filters[key]);
          return `${key} = ?`;
        }
      });

      whereClause = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
    }

    return { whereClause, values };
  }
}