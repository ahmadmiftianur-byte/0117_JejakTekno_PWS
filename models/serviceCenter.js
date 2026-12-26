module.exports = (sequelize, DataTypes) => {
  const ServiceCenter = sequelize.define('ServiceCenter', {
    name: { type: DataTypes.STRING(150), allowNull: false },
    address: { type: DataTypes.STRING(255), allowNull: false },
    phone: DataTypes.STRING(30)
  }, { tableName: 'service_centers' });
  ServiceCenter.associate = (db) => ServiceCenter.hasMany(db.ServiceTicket, { foreignKey: 'service_center_id', as: 'tickets' });
  return ServiceCenter;
};
