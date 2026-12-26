require('dotenv').config();
const { User, sequelize } = require('../models');

async function main() {
  const email = String(process.argv[2] || '').trim().toLowerCase();
  const role = String(process.argv[3] || '').trim().toLowerCase();
  if (!email || !['user', 'admin'].includes(role)) {
    console.error('Cara pakai: npm run user:role -- <email> <user|admin>');
    process.exitCode = 1;
    return;
  }

  try {
    await sequelize.authenticate();
    const [updated] = await User.update({ role }, { where: { email } });
    if (!updated) {
      console.error(`Akun ${email} tidak ditemukan. Daftarkan akun lebih dulu.`);
      process.exitCode = 1;
      return;
    }
    console.log(`Role akun ${email} berhasil diubah menjadi ${role}.`);
  } finally {
    await sequelize.close();
  }
}

main().catch((error) => {
  console.error('Gagal mengubah role:', error.message);
  process.exitCode = 1;
});
