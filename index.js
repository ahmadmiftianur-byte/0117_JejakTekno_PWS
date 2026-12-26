require('dotenv').config();
const app = require('./app');
const { sequelize } = require('./models');

if (require.main === module) {
  sequelize.authenticate()
    .then(() => {
      console.log('Database terhubung.');
      const port = Number(process.env.PORT || 4000);
      app.listen(port, () => console.log(`JejakTekno API berjalan pada port ${port}.`));
    })
    .catch((error) => {
      console.error('Koneksi database gagal:', error.message);
      process.exitCode = 1;
    });
}

module.exports = app;
