require('dotenv').config();

const base = {
  dialect: 'postgres',
  dialectModule: require('pg'),
  logging: false,
  define: { underscored: true },
  pool: { max: 3, min: 0, idle: 10000, acquire: 30000 },
  ...(process.env.DB_SSL === 'true' ? {
    dialectOptions: { ssl: { require: true, ...(process.env.DB_CA_CERT ? { ca: process.env.DB_CA_CERT.replace(/\\n/g, '\n') } : {}) } }
  } : {})
};

const config = process.env.DATABASE_URL
  ? { ...base, use_env_variable: 'DATABASE_URL' }
  : {
      ...base,
      host: process.env.DB_HOST || 'localhost',
      port: Number(process.env.DB_PORT || 5432),
      database: process.env.DB_NAME || 'jejaktekno_test',
      username: process.env.DB_USER || 'postgres',
      password: process.env.DB_PASSWORD || ''
    };

module.exports = { development: config, test: config, production: config };
