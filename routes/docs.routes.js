const router = require('express').Router();
const swaggerUi = require('swagger-ui-express');
const openapi = require('../docs/openapi');

router.get('/openapi.json', (req, res) => res.json(openapi));
// Referensi eksplisit memastikan aset Swagger ikut dibundel oleh Vercel.
const swaggerAssets = {
  'swagger-ui.css': require.resolve('swagger-ui-dist/swagger-ui.css'),
  'swagger-ui-bundle.js': require.resolve('swagger-ui-dist/swagger-ui-bundle.js'),
  'swagger-ui-standalone-preset.js': require.resolve('swagger-ui-dist/swagger-ui-standalone-preset.js'),
  'favicon-16x16.png': require.resolve('swagger-ui-dist/favicon-16x16.png'),
  'favicon-32x32.png': require.resolve('swagger-ui-dist/favicon-32x32.png')
};
for (const [name, file] of Object.entries(swaggerAssets)) {
  router.get(`/${name}`, (req, res) => res.sendFile(file));
}
router.use('/', swaggerUi.serve, swaggerUi.setup(openapi));

module.exports = { prefix: '/api-docs', router };
