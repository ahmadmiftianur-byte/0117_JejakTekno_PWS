// Jalankan pemeriksaan integrasi dalam mode test.
// verify-api.js hanya mengizinkan database lokal jejaktekno_test.
process.env.NODE_ENV = 'test';
require('./verify-api');
