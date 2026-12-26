module.exports = {
  async up(q, S) {
    await q.createTable('service_centers', {
      id: { type: S.INTEGER, primaryKey: true, autoIncrement: true },
      name: { type: S.STRING(150), allowNull: false }, address: { type: S.STRING(255), allowNull: false }, phone: S.STRING(30),
      created_at: { type: S.DATE, allowNull: false }, updated_at: { type: S.DATE, allowNull: false }
    });
  },
  async down(q) { await q.dropTable('service_centers'); }
};
