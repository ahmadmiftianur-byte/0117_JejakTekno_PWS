module.exports = (sequelize, DataTypes) => {
  const User = sequelize.define('User', {
    name: { type: DataTypes.STRING(100), allowNull: false },
    email: { type: DataTypes.STRING(254), allowNull: false, unique: true },
    password_hash: { type: DataTypes.STRING(255), allowNull: false },
    role: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'user' }
  }, { tableName: 'users', defaultScope: { attributes: { exclude: ['password_hash'] } }, scopes: { withPassword: {} } });
  User.associate = (db) => {
    User.hasMany(db.Device, { foreignKey: 'user_id', as: 'devices' });
    User.hasMany(db.RefreshToken, { foreignKey: 'user_id', as: 'refreshTokens' });
  };
  return User;
};
