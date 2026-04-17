import { Sequelize } from 'sequelize';

const {
  DB_HOST = '127.0.0.1',
  DB_PORT = '3306',
  DB_NAME = 'befree',
  DB_USER = 'root',
  DB_PASSWORD = '',
  NODE_ENV,
} = process.env;

// Reuse the Sequelize instance across hot reloads in dev and across
// serverless invocations that share the same container in prod.
const globalForSequelize = globalThis;

function createSequelize() {
  return new Sequelize(DB_NAME, DB_USER, DB_PASSWORD, {
    host: DB_HOST,
    port: Number(DB_PORT),
    dialect: 'mysql',
    logging: NODE_ENV === 'development' ? console.log : false,
    pool: {
      max: 10,
      min: 0,
      idle: 10_000,
      acquire: 30_000,
    },
    define: {
      underscored: true,
      freezeTableName: true,
    },
  });
}

export const sequelize =
  globalForSequelize.__sequelize__ ?? createSequelize();

if (!globalForSequelize.__sequelize__) {
  globalForSequelize.__sequelize__ = sequelize;
}

let connectionReady;

export async function connectDB() {
  if (!connectionReady) {
    connectionReady = sequelize.authenticate().then(async () => {
      // Ensure models are registered before syncing.
      await import('@/models/User.js');
      if (NODE_ENV !== 'production') {
        await sequelize.sync();
      }
    });
  }
  return connectionReady;
}
