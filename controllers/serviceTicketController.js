const { Op } = require('sequelize');
const { Device, ServiceCenter, ServiceTicket } = require('../models');
const { positiveId, isDateOnly, searchText } = require('../utils/validation');

const validStatuses = new Set(['pending', 'in_progress', 'completed', 'cancelled']);

function validBody(body, partial = false) {
  if (!partial && (!body.device_id || !body.service_center_id || !body.issue || !body.received_date)) return false;
  if (body.device_id !== undefined && !positiveId(body.device_id)) return false;
  if (body.service_center_id !== undefined && !positiveId(body.service_center_id)) return false;
  if (body.issue !== undefined && (typeof body.issue !== 'string' || !body.issue.trim() || body.issue.trim().length > 5000)) return false;
  if (body.received_date !== undefined && !isDateOnly(body.received_date)) return false;
  if (body.status !== undefined && !validStatuses.has(body.status)) return false;
  if (body.cost !== undefined && body.cost !== null && (!Number.isFinite(Number(body.cost)) || Number(body.cost) < 0)) return false;
  if (body.notes !== undefined && body.notes !== null && typeof body.notes !== 'string') return false;
  return true;
}

async function ownedDevice(deviceId, userId) {
  return Device.findOne({ where: { id: deviceId, user_id: userId } });
}

async function list(req, res, next) {
  try {
    const data = await ServiceTicket.findAll({
      include: [
        { model: Device, as: 'device', required: true, where: { user_id: req.user.id } },
        { model: ServiceCenter, as: 'serviceCenter' }
      ],
      order: [['received_date', 'DESC']]
    });
    return res.json({ data });
  } catch (error) { return next(error); }
}

async function search(req, res, next) {
  const q = searchText(req.query.q);
  if (q === null) return res.status(400).json({ message: 'q harus berupa teks maksimal 100 karakter.' });
  try {
    const where = q ? { [Op.or]: [
      { issue: { [Op.iLike]: `%${q}%` } },
      { notes: { [Op.iLike]: `%${q}%` } },
      { status: { [Op.iLike]: `%${q}%` } }
    ] } : {};
    const data = await ServiceTicket.findAll({
      where,
      include: [
        { model: Device, as: 'device', required: true, where: { user_id: req.user.id } },
        { model: ServiceCenter, as: 'serviceCenter' }
      ],
      order: [['received_date', 'DESC']]
    });
    return res.json({ data });
  } catch (error) { return next(error); }
}

async function getById(req, res, next) {
  const id = positiveId(req.params.id);
  if (!id) return res.status(400).json({ message: 'ID tiket servis tidak valid.' });
  try {
    const data = await ServiceTicket.findOne({
      where: { id },
      include: [
        { model: Device, as: 'device', required: true, where: { user_id: req.user.id } },
        { model: ServiceCenter, as: 'serviceCenter' }
      ]
    });
    return data ? res.json({ data }) : res.status(404).json({ message: 'Tiket servis tidak ditemukan.' });
  } catch (error) { return next(error); }
}

async function create(req, res, next) {
  const body = req.body || {};
  if (!validBody(body)) return res.status(400).json({ message: 'Data tiket servis tidak valid.' });
  try {
    const device = await ownedDevice(Number(body.device_id), req.user.id);
    if (!device) return res.status(404).json({ message: 'Perangkat milik akun ini tidak ditemukan.' });
    const center = await ServiceCenter.findByPk(Number(body.service_center_id));
    if (!center) return res.status(400).json({ message: 'Pusat servis tidak ditemukan.' });
    const data = await ServiceTicket.create({
      device_id: device.id,
      service_center_id: center.id,
      issue: body.issue.trim(),
      received_date: body.received_date,
      status: body.status || 'pending',
      cost: body.cost ?? null,
      notes: body.notes?.trim() || null
    });
    return res.status(201).json({ message: 'Tiket servis berhasil dibuat.', data });
  } catch (error) { return next(error); }
}

async function update(req, res, next) {
  const id = positiveId(req.params.id);
  const body = req.body || {};
  if (!id) return res.status(400).json({ message: 'ID tiket servis tidak valid.' });
  if (!validBody(body, true) || !Object.keys(body).length) return res.status(400).json({ message: 'Data perubahan tiket servis tidak valid.' });
  try {
    const data = await ServiceTicket.findOne({
      where: { id },
      include: [{ model: Device, as: 'device', required: true, where: { user_id: req.user.id } }]
    });
    if (!data) return res.status(404).json({ message: 'Tiket servis tidak ditemukan.' });
    if (body.device_id !== undefined) {
      const device = await ownedDevice(Number(body.device_id), req.user.id);
      if (!device) return res.status(404).json({ message: 'Perangkat milik akun ini tidak ditemukan.' });
      data.device_id = device.id;
    }
    if (body.service_center_id !== undefined) {
      const center = await ServiceCenter.findByPk(Number(body.service_center_id));
      if (!center) return res.status(400).json({ message: 'Pusat servis tidak ditemukan.' });
      data.service_center_id = center.id;
    }
    for (const field of ['issue', 'received_date', 'status', 'cost', 'notes']) {
      if (body[field] !== undefined) data[field] = typeof body[field] === 'string' && field !== 'received_date' ? body[field].trim() || null : body[field];
    }
    await data.save();
    return res.json({ message: 'Tiket servis berhasil diperbarui.', data });
  } catch (error) { return next(error); }
}

async function remove(req, res, next) {
  const id = positiveId(req.params.id);
  if (!id) return res.status(400).json({ message: 'ID tiket servis tidak valid.' });
  try {
    const data = await ServiceTicket.findOne({
      where: { id },
      include: [{ model: Device, as: 'device', required: true, where: { user_id: req.user.id } }]
    });
    if (!data) return res.status(404).json({ message: 'Tiket servis tidak ditemukan.' });
    await data.destroy();
    return res.status(204).end();
  } catch (error) { return next(error); }
}

module.exports = { list, search, getById, create, update, remove };
