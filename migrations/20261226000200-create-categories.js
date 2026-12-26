module.exports = {
  async up(q, S) {
    await q.createTable('categories', {
      id: { type: S.INTEGER, primaryKey: true, autoIncrement: true },
      name: { type: S.STRING(100), allowNull: false, unique: true }, description: S.TEXT,
      created_at: { type: S.DATE, allowNull: false }, updated_at: { type: S.DATE, allowNull: false }
    });
  },
  async down(q) { await q.dropTable('categories'); }
};
