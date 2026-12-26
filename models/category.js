module.exports = (sequelize, DataTypes) => {
  const Category = sequelize.define('Category', {
    name: { type: DataTypes.STRING(100), allowNull: false, unique: true },
    description: DataTypes.TEXT
  }, { tableName: 'categories' });
  Category.associate = (db) => Category.hasMany(db.Device, { foreignKey: 'category_id', as: 'devices' });
  return Category;
};
