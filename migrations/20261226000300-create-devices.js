module.exports = {
  async up(q, S) {
    await q.createTable('devices', {
      id: { type: S.INTEGER, primaryKey: true, autoIncrement: true },
      user_id: { type: S.INTEGER, allowNull: false, references: { model: 'users', key: 'id' }, onDelete: 'RESTRICT' },
      category_id: { type: S.INTEGER, allowNull: false, references: { model: 'categories', key: 'id' }, onDelete: 'RESTRICT' },
      name: { type: S.STRING(150), allowNull: false }, brand: { type: S.STRING(100), allowNull: false },
      model: S.STRING(100), serial_number: S.STRING(100), purchase_date: S.DATEONLY,
      created_at: { type: S.DATE, allowNull: false }, updated_at: { type: S.DATE, allowNull: false }
    });
  },
  async down(q) { await q.dropTable('devices'); }
};
