module.exports = (sequelize, DataTypes) => {
  const Device = sequelize.define('Device', {
    user_id: { type: DataTypes.INTEGER, allowNull: false },
    category_id: { type: DataTypes.INTEGER, allowNull: false },
    name: { type: DataTypes.STRING(150), allowNull: false },
    brand: { type: DataTypes.STRING(100), allowNull: false },
    model: DataTypes.STRING(100), serial_number: DataTypes.STRING(100), purchase_date: DataTypes.DATEONLY
  }, { tableName: 'devices' });
  Device.associate = (db) => {
    Device.belongsTo(db.User, { foreignKey: 'user_id', as: 'owner' });
    Device.belongsTo(db.Category, { foreignKey: 'category_id', as: 'category' });
    Device.hasMany(db.Warranty, { foreignKey: 'device_id', as: 'warranties' });
    Device.hasMany(db.ServiceTicket, { foreignKey: 'device_id', as: 'tickets' });
  };
  return Device;
};
