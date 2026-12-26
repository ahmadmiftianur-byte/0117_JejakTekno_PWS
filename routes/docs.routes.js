const router = require('express').Router();
const swaggerUi = require('swagger-ui-express');
const openapi = require('../docs/openapi');

router.get('/openapi.json', (req, res) => res.json(openapi));
router.use('/', swaggerUi.serve, swaggerUi.setup(openapi));

module.exports = { prefix: '/api-docs', router };
