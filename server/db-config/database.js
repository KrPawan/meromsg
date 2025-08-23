import { Sequelize } from 'sequelize';

// Database configuration
const sequelize = new Sequelize(
  process.env.DB_NAME || 'whatsms',
  process.env.DB_USER || 'root',
  process.env.DB_PASSWORD || '',
  {
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 3306,
    dialect: 'mysql',
    logging: false, // Disable SQL query logging
    pool: {
      max: 5,
      min: 0,
      acquire: 30000,
      idle: 10000
    },
    define: {
      timestamps: true,
      underscored: false
    }
  }
);

// Test the connection
const testConnection = async () => {
  try {
    await sequelize.authenticate();
    console.log('Database connection established successfully.');
  } catch (error) {
    console.error('Unable to connect to the database:', error);
  }
};

// Initialize database
const initDatabase = async () => {
  try {
    // Use alter: true to safely modify existing tables without losing data
    await sequelize.sync({ alter: true, force: false });
    console.log('Database synchronized successfully.');
  } catch (error) {
    console.error('Error synchronizing database:', error);
  }
};

export {
  sequelize,
  testConnection,
  initDatabase
};

export default sequelize;