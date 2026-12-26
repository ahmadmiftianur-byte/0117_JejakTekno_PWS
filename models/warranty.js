module.exports = (sequelize, DataTypes) => {
  const Warranty = sequelize.define('Warranty', {
    device_id: { type: DataTypes.INTEGER, allowNull: false },
    provider: { type: DataTypes.STRING(150), allowNull: false },
    reference_number: DataTypes.STRING(100),
    start_date: { type: DataTypes.DATEONLY, allowNull: false },
    end_date: { type: DataTypes.DATEONLY, allowNull: false }, notes: DataTypes.TEXT
  }, { tableName: 'warranties' });
  Warranty.associate = (db) => Warranty.belongsTo(db.Device, { foreignKey: 'device_id', as: 'device' });
  return Warranty;
};
