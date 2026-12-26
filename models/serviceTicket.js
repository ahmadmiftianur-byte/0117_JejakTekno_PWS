module.exports = (sequelize, DataTypes) => {
  const ServiceTicket = sequelize.define('ServiceTicket', {
    device_id: { type: DataTypes.INTEGER, allowNull: false },
    service_center_id: { type: DataTypes.INTEGER, allowNull: false },
    issue: { type: DataTypes.TEXT, allowNull: false },
    received_date: { type: DataTypes.DATEONLY, allowNull: false },
    status: { type: DataTypes.STRING(30), allowNull: false, defaultValue: 'pending' },
    cost: DataTypes.DECIMAL(12, 2), notes: DataTypes.TEXT
  }, { tableName: 'service_tickets' });
  ServiceTicket.associate = (db) => {
    ServiceTicket.belongsTo(db.Device, { foreignKey: 'device_id', as: 'device' });
    ServiceTicket.belongsTo(db.ServiceCenter, { foreignKey: 'service_center_id', as: 'serviceCenter' });
  };
  return ServiceTicket;
};
