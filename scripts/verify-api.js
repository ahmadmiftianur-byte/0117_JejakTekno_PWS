// Integration checks against a dedicated empty PostgreSQL test database.
require('dotenv').config();
const assert = require('node:assert/strict');
const crypto = require('node:crypto');

const testHost = (process.env.DB_HOST || 'localhost').toLowerCase();
if (process.env.NODE_ENV !== 'test' || process.env.DB_NAME !== 'jejaktekno_test' || process.env.DATABASE_URL ||
    !['localhost', '127.0.0.1', '::1'].includes(testHost)) {
  throw new Error('Use NODE_ENV=test and DB_NAME=jejaktekno_test with a dedicated local database.');
}
const { sequelize, User } = require('../models');
const app = require('../app');

async function main() {
  await sequelize.authenticate();
  const server = app.listen(0, '127.0.0.1');
  await new Promise((resolve, reject) => { server.once('listening', resolve); server.once('error', reject); });
  const base = `http://127.0.0.1:${server.address().port}`;
  const suffix = crypto.randomBytes(4).toString('hex');
  const password = `Testing-${suffix}-123!`;
  let passed = 0;
  const failures = [];

  async function request(label, method, path, expected, body, token) {
    const response = await fetch(base + path, {
      method,
      headers: { ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}), ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      ...(body !== undefined ? { body: JSON.stringify(body) } : {})
    });
    const raw = await response.text();
    assert.equal(response.status, expected, `${label}: ${raw}`);
    console.log(`PASS ${label} (${response.status})`);
    passed++;
    return raw ? JSON.parse(raw) : null;
  }

  async function account(role) {
    const email = `${role}-${suffix}@example.test`;
    const credentials = { email, password };
    const registered = await request(`register ${role}`, 'POST', '/api/auth/register', 201, { name: `Test ${role}`, ...credentials });
    assert.equal(registered.data.role, 'user');
    assert.ok(!('password_hash' in registered.data));
    if (role === 'admin') await User.update({ role: 'admin' }, { where: { email } });
    const login = await request(`login ${role}`, 'POST', '/api/auth/login', 200, credentials);
    assert.equal(login.data.role, role === 'admin' ? 'admin' : 'user');
    assert.ok(login.access_token && login.refresh_token);
    return { ...credentials, ...login };
  }

  async function createReadSearchUpdate(path, label, input, change, query, token) {
    const created = await request(`${label} create`, 'POST', path, 201, input, token);
    const id = created.data.id;
    assert.ok(id);
    const list = await request(`${label} list`, 'GET', path, 200, undefined, token);
    assert.ok(list.data.some(row => row.id === id));
    const single = await request(`${label} read by ID`, 'GET', `${path}/${id}`, 200, undefined, token);
    assert.equal(single.data.id, id);
    const search = await request(`${label} search`, 'GET', `${path}/search?q=${encodeURIComponent(query)}`, 200, undefined, token);
    assert.ok(search.data.some(row => row.id === id));
    const updated = await request(`${label} update`, 'PUT', `${path}/${id}`, 200, change, token);
    for (const [key, value] of Object.entries(change)) assert.equal(String(updated.data[key]), String(value));
    return id;
  }

  async function remove(path, id, token, label) {
    await request(`${label} delete`, 'DELETE', `${path}/${id}`, 204, undefined, token);
    await request(`${label} deleted record`, 'GET', `${path}/${id}`, 404, undefined, token);
  }

  async function conflict(label, path, token) {
    try {
      await request(label, 'DELETE', path, 409, undefined, token);
    } catch (error) {
      failures.push(error.message);
      console.error('FAIL:', error.message);
    }
  }

  try {
    const admin = await account('admin');
    const user = await account('user');
    const other = await account('other');
    const a = admin.access_token, u = user.access_token, o = other.access_token;
    await request('duplicate email rejected', 'POST', '/api/auth/register', 409, { name: 'Duplicate', email: user.email, password });
    await request('incorrect password rejected', 'POST', '/api/auth/login', 401, { email: user.email, password: 'wrong-password' });
    const me = await request('account profile', 'GET', '/api/account/me', 200, undefined, u);
    assert.equal(me.data.email, user.email);
    await request('user denied category write', 'POST', '/api/categories', 403, { name: 'Forbidden' }, u);
    await request('user denied center write', 'POST', '/api/service-centers', 403, { name: 'Forbidden' }, u);

    const category = await createReadSearchUpdate('/api/categories', 'category', { name: `Category ${suffix}` }, { description: 'Updated category' }, suffix, a);
    const center = await createReadSearchUpdate('/api/service-centers', 'service center', { name: `Center ${suffix}`, address: 'Test address' }, { phone: '0812345678' }, suffix, a);
    const device = await createReadSearchUpdate('/api/devices', 'device', { category_id: category, name: `Device ${suffix}`, brand: 'Test brand' }, { model: 'Updated model' }, suffix, u);
    await request('other user cannot read device', 'GET', `/api/devices/${device}`, 404, undefined, o);
    await request('other user cannot update device', 'PUT', `/api/devices/${device}`, 404, { name: 'Forbidden' }, o);
    await request('other user cannot delete device', 'DELETE', `/api/devices/${device}`, 404, undefined, o);
    const invisible = await request('other user device search', 'GET', `/api/devices/search?q=${suffix}`, 200, undefined, o);
    assert.ok(!invisible.data.some(row => row.id === device));
    const dates = { start_date: '2020-01-01', end_date: '2099-12-31' };
    await request('invalid warranty dates rejected', 'POST', '/api/warranties', 400, { device_id: device, provider: 'Test', start_date: dates.end_date, end_date: dates.start_date }, u);
    await request('other user cannot create warranty', 'POST', '/api/warranties', 404, { device_id: device, provider: 'Test', ...dates }, o);
    const warranty = await createReadSearchUpdate('/api/warranties', 'warranty', { device_id: device, provider: `Provider ${suffix}`, ...dates }, { notes: 'Updated warranty' }, suffix, u);
    const warrantyData = await request('warranty status', 'GET', `/api/warranties/${warranty}`, 200, undefined, u);
    assert.equal(warrantyData.data.warranty_status, 'active');
    await request('other user cannot read warranty', 'GET', `/api/warranties/${warranty}`, 404, undefined, o);
    await request('invalid ticket status rejected', 'POST', '/api/service-tickets', 400, { device_id: device, service_center_id: center, issue: 'Test', received_date: '2026-12-26', status: 'unknown' }, u);
    const ticket = await createReadSearchUpdate('/api/service-tickets', 'ticket', { device_id: device, service_center_id: center, issue: `Issue ${suffix}`, received_date: '2026-12-26' }, { status: 'completed' }, suffix, u);
    await request('other user cannot read ticket', 'GET', `/api/service-tickets/${ticket}`, 404, undefined, o);
    const dashboard = await request('dashboard summary', 'GET', '/api/dashboard/summary', 200, undefined, u);
    assert.equal(dashboard.data.devices, 1);
    assert.equal(dashboard.data.warranties.active, 1);
    assert.equal(dashboard.data.tickets.completed, 1);
    await conflict('related category cannot be deleted', `/api/categories/${category}`, a);
    await conflict('related center cannot be deleted', `/api/service-centers/${center}`, a);
    await conflict('related device cannot be deleted', `/api/devices/${device}`, u);
    await remove('/api/service-tickets', ticket, u, 'ticket');
    await remove('/api/warranties', warranty, u, 'warranty');
    await remove('/api/devices', device, u, 'device');
    await remove('/api/service-centers', center, a, 'service center');
    await remove('/api/categories', category, a, 'category');

    const refreshed = await request('refresh token rotation', 'POST', '/api/auth/refresh', 200, { refresh_token: user.refresh_token });
    assert.notEqual(refreshed.refresh_token, user.refresh_token);
    await request('old refresh token rejected', 'POST', '/api/auth/refresh', 401, { refresh_token: user.refresh_token });
    await request('new access token works', 'GET', '/api/account/me', 200, undefined, refreshed.access_token);
    await request('logout', 'POST', '/api/auth/logout', 200, { refresh_token: refreshed.refresh_token });
    await request('logged-out refresh token rejected', 'POST', '/api/auth/refresh', 401, { refresh_token: refreshed.refresh_token });
    console.log(`RESULT: ${passed} HTTP checks passed; ${failures.length} failed.`);
    if (failures.length) process.exitCode = 1;
  } finally {
    await new Promise(resolve => server.close(resolve));
    await sequelize.close();
  }
}

main().catch(error => { console.error('FAIL:', error.message); process.exitCode = 1; });
