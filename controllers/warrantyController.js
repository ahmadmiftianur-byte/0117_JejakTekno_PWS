const { Op } = require('sequelize');
const { Device, Warranty } = require('../models');
const { positiveId, isDateOnly, searchText } = require('../utils/validation');

function present(row) {
  const data = row.toJSON();
  const today = new Date().toISOString().slice(0, 10);
  data.warranty_status = data.end_date >= today ? 'active' : 'expired';
  return data;
}

function validBody(body, partial = false) {
  if (!partial && (!body.device_id || !body.provider || !body.start_date || !body.end_date)) return false;
  if (body.device_id !== undefined && !positiveId(body.device_id)) return false;
  if (body.provider !== undefined && (typeof body.provider !== 'string' || !body.provider.trim() || body.provider.trim().length > 150)) return false;
  if (body.reference_number !== undefined && body.reference_number !== null && (typeof body.reference_number !== 'string' || body.reference_number.length > 100)) return false;
  if (body.notes !== undefined && body.notes !== null && typeof body.notes !== 'string') return false;
  if (body.start_date !== undefined && !isDateOnly(body.start_date)) return false;
  if (body.end_date !== undefined && !isDateOnly(body.end_date)) return false;
  if (body.start_date && body.end_date && body.end_date < body.start_date) return false;
  return true;
}

async function ownedDevice(deviceId, userId) {
  return Device.findOne({ where: { id: deviceId, user_id: userId } });
}

async function list(req, res, next) {
  try {
    const rows = await Warranty.findAll({
      include: [{ model: Device, as: 'device', required: true, where: { user_id: req.user.id } }],
      order: [['end_date', 'ASC']]
    });
    return res.json({ data: rows.map(present) });
  } catch (error) { return next(error); }
}

async function search(req, res, next) {
  const q = searchText(req.query.q);
  if (q === null) return res.status(400).json({ message: 'q harus berupa teks maksimal 100 karakter.' });
  try {
    const where = q ? { [Op.or]: [
      { provider: { [Op.iLike]: `%${q}%` } },
      { reference_number: { [Op.iLike]: `%${q}%` } },
      { notes: { [Op.iLike]: `%${q}%` } }
    ] } : {};
    const rows = await Warranty.findAll({
      where,
      include: [{ model: Device, as: 'device', required: true, where: { user_id: req.user.id } }],
      order: [['end_date', 'ASC']]
    });
    return res.json({ data: rows.map(present) });
  } catch (error) { return next(error); }
}

async function getById(req, res, next) {
  const id = positiveId(req.params.id);
  if (!id) return res.status(400).json({ message: 'ID garansi tidak valid.' });
  try {
    const row = await Warranty.findOne({
      where: { id },
      include: [{ model: Device, as: 'device', required: true, where: { user_id: req.user.id } }]
    });
    return row ? res.json({ data: present(row) }) : res.status(404).json({ message: 'Garansi tidak ditemukan.' });
  } catch (error) { return next(error); }
}

async function create(req, res, next) {
  const body = req.body || {};
  if (!validBody(body)) return res.status(400).json({ message: 'Data garansi tidak valid; tanggal akhir harus sama atau setelah tanggal mulai.' });
  try {
    const device = await ownedDevice(Number(body.device_id), req.user.id);
    if (!device) return res.status(404).json({ message: 'Perangkat milik akun ini tidak ditemukan.' });
    const row = await Warranty.create({
      device_id: device.id,
      provider: body.provider.trim(),
      reference_number: body.reference_number?.trim() || null,
      start_date: body.start_date,
      end_date: body.end_date,
      notes: body.notes?.trim() || null
    });
    return res.status(201).json({ message: 'Garansi berhasil ditambahkan.', data: present(row) });
  } catch (error) { return next(error); }
}

async function update(req, res, next) {
  const id = positiveId(req.params.id);
  const body = req.body || {};
  if (!id) return res.status(400).json({ message: 'ID garansi tidak valid.' });
  if (!validBody(body, true) || !Object.keys(body).length) return res.status(400).json({ message: 'Data perubahan garansi tidak valid.' });
  try {
    const row = await Warranty.findOne({
      where: { id },
      include: [{ model: Device, as: 'device', required: true, where: { user_id: req.user.id } }]
    });
    if (!row) return res.status(404).json({ message: 'Garansi tidak ditemukan.' });
    if (body.device_id !== undefined) {
      const device = await ownedDevice(Number(body.device_id), req.user.id);
      if (!device) return res.status(404).json({ message: 'Perangkat milik akun ini tidak ditemukan.' });
      row.device_id = device.id;
    }
    for (const field of ['provider', 'reference_number', 'start_date', 'end_date', 'notes']) {
      if (body[field] !== undefined) row[field] = typeof body[field] === 'string' ? body[field].trim() || null : body[field];
    }
    if (row.end_date < row.start_date) return res.status(400).json({ message: 'Tanggal akhir tidak boleh sebelum tanggal mulai.' });
    await row.save();
    return res.json({ message: 'Garansi berhasil diperbarui.', data: present(row) });
  } catch (error) { return next(error); }
}

async function remove(req, res, next) {
  const id = positiveId(req.params.id);
  if (!id) return res.status(400).json({ message: 'ID garansi tidak valid.' });
  try {
    const row = await Warranty.findOne({
      where: { id },
      include: [{ model: Device, as: 'device', required: true, where: { user_id: req.user.id } }]
    });
    if (!row) return res.status(404).json({ message: 'Garansi tidak ditemukan.' });
    await row.destroy();
    return res.status(204).end();
  } catch (error) { return next(error); }
}

module.exports = { list, search, getById, create, update, remove };
