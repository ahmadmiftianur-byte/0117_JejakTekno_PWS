const { Sequelize, DataTypes } = require('sequelize');
const config = require('../config/config')[process.env.NODE_ENV || 'development'];
const sequelize = config.use_env_variable
  ? new Sequelize(process.env[config.use_env_variable], config)
  : new Sequelize(config.database, config.username, config.password, config);

const db = { sequelize, Sequelize };
const modelFactories = [
  require('./category'),
  require('./device'),
  require('./refreshToken'),
  require('./serviceCenter'),
  require('./serviceTicket'),
  require('./user'),
  require('./warranty')
];
for (const createModel of modelFactories) {
  const model = createModel(sequelize, DataTypes);
  db[model.name] = model;
}
for (const model of Object.values(db)) {
  if (model && typeof model.associate === 'function') model.associate(db);
}
module.exports = db;
