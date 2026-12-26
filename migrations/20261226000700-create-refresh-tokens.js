module.exports = {
  async up(q, S) {
    await q.createTable('refresh_tokens', {
      id: { type: S.INTEGER, primaryKey: true, autoIncrement: true },
      user_id: { type: S.INTEGER, allowNull: false, references: { model: 'users', key: 'id' }, onDelete: 'CASCADE' },
      token_hash: { type: S.STRING(64), allowNull: false, unique: true },
      expires_at: { type: S.DATE, allowNull: false },
      revoked_at: S.DATE,
      created_at: { type: S.DATE, allowNull: false },
      updated_at: { type: S.DATE, allowNull: false }
    });
    await q.addIndex('refresh_tokens', ['user_id']);
  },
  async down(q) { await q.dropTable('refresh_tokens'); }
};
