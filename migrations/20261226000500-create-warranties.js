module.exports = {
  async up(q, S) {
    await q.createTable('warranties', {
      id: { type: S.INTEGER, primaryKey: true, autoIncrement: true },
      device_id: { type: S.INTEGER, allowNull: false, references: { model: 'devices', key: 'id' }, onDelete: 'RESTRICT' },
      provider: { type: S.STRING(150), allowNull: false }, reference_number: S.STRING(100),
      start_date: { type: S.DATEONLY, allowNull: false }, end_date: { type: S.DATEONLY, allowNull: false }, notes: S.TEXT,
      created_at: { type: S.DATE, allowNull: false }, updated_at: { type: S.DATE, allowNull: false }
    });
    await q.sequelize.query('ALTER TABLE warranties ADD CONSTRAINT warranty_date_order CHECK (end_date >= start_date)');
  },
  async down(q) { await q.dropTable('warranties'); }
};
