module.exports = {
  async up(q, S) {
    await q.createTable('users', {
      id: { type: S.INTEGER, primaryKey: true, autoIncrement: true },
      name: { type: S.STRING(100), allowNull: false },
      email: { type: S.STRING(254), allowNull: false, unique: true },
      password_hash: { type: S.STRING(255), allowNull: false },
      role: { type: S.STRING(20), allowNull: false, defaultValue: 'user' },
      created_at: { type: S.DATE, allowNull: false }, updated_at: { type: S.DATE, allowNull: false }
    });
  },
  async down(q) { await q.dropTable('users'); }
};
