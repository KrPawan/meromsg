import mysql from 'mysql2';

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

  constructor(TableName) {
    this.TableName = TableName.toUpperCase();
  }

  async FetchAsync() {
    const result = await dbPool.query(`SELECT * FROM ${this.TableName}`);
    return result[0];
  }

  async FetchByKey(key, value){
    if (!key || !value) {
      throw new Error('Invalid argument');
    }

    const result = await dbPool.query(`SELECT * FROM ${this.TableName} WHERE ${key} = ?`, [value]);
    return result[0]; 
  }

  async FetchByQuery(query, params){
    if (!query || !params || !Array.isArray(params)) {
      throw new Error('Invalid argument');
    }

    const result = await dbPool.query(query, params);
    return result[0]; 
  }

  async FetchColumnsAsync(columns) {
    if (!Array.isArray(columns)) {
      throw new Error('Invalid argument');
    }

    columns = columns.join(', ').toUpperCase();
    const result = await dbPool.query(`SELECT ${columns} FROM ${this.TableName}`);
    return result[0];
  }

  async CountAsync() {
    const result = await dbPool.query(`SELECT COUNT(1) as 'Count' FROM ${this.TableName}`);
    return result[0][0].Count;
  }

  async InsertAsync(model) {
    let columns = Object.keys(model);
    columns = columns.filter(col => col.toLowerCase() != 'id');
    let params = [];
    var columnList = '';
    const columnCount = columns.length;
    for (let index = 0; index < columnCount; index++) {
      columnList += `${columns[index]}`;

      if (index != columnCount - 1) { // Not the last element
        columnList += `, `;
      }

      params.push(model[columns[index]]);
    }

    columnList = columnList.toUpperCase();
    const parameterList = params.map(_ => '?').join(', ');

    console.log(`INSERT INTO ${this.TableName} (${columnList}) VALUES (${parameterList})`,
      params);
    const result = await dbPool.query(
      `INSERT INTO ${this.TableName} (${columnList}) VALUES (${parameterList})`,
      params
    );

    return result[0].insertId;
  }

  async UpdateAsync(id, model) {
    let columns = Object.keys(model);
    console.log(this.Model)
    const primaryKey = 'id';
    if (!primaryKey) {
      throw new Error('Invalid primary key');
    }

    columns = columns.filter(col => col.toLowerCase() != 'id');
    let params = [];
    var parameterList = '';
    const columnCount = columns.length;
    for (let index = 0; index < columnCount; index++) {
      parameterList += `${columns[index].toUpperCase()} = ?`;

      if (index != columnCount - 1) { // Not the last element
        parameterList += `, `;
      }

      params.push(model[columns[index]]);
    }

    params.push(...[id]); // Merge two arrays into one
    const result = await dbPool.query(
      `UPDATE ${this.TableName} SET ${parameterList} WHERE ${primaryKey} = ?`,
      params
    );

    return result[0].affectedRows;
  }

  async DeleteAsync(id) {
    const primaryKey = 'id';
    const result = await dbPool.query(`DELETE FROM ${this.TableName} WHERE ${primaryKey} = ?`, [id]);
    return result[0].affectedRows;
  }
}