module.exports = {
  async up(q, S) {
    await q.createTable('service_tickets', {
      id: { type: S.INTEGER, primaryKey: true, autoIncrement: true },
      device_id: { type: S.INTEGER, allowNull: false, references: { model: 'devices', key: 'id' }, onDelete: 'RESTRICT' },
      service_center_id: { type: S.INTEGER, allowNull: false, references: { model: 'service_centers', key: 'id' }, onDelete: 'RESTRICT' },
      issue: { type: S.TEXT, allowNull: false }, received_date: { type: S.DATEONLY, allowNull: false },
      status: { type: S.STRING(30), allowNull: false, defaultValue: 'pending' }, cost: S.DECIMAL(12, 2), notes: S.TEXT,
      created_at: { type: S.DATE, allowNull: false }, updated_at: { type: S.DATE, allowNull: false }
    });
    await q.sequelize.query("ALTER TABLE service_tickets ADD CONSTRAINT ticket_status_valid CHECK (status IN ('pending','in_progress','completed','cancelled')), ADD CONSTRAINT ticket_cost_valid CHECK (cost >= 0)");
  },
  async down(q) { await q.dropTable('service_tickets'); }
};
