const { Op } = require('sequelize');
const { ServiceCenter } = require('../models');
const { positiveId, searchText } = require('../utils/validation');

async function list(req, res, next) {
  try {
    return res.json({ data: await ServiceCenter.findAll({ order: [['name', 'ASC']] }) });
  } catch (error) { return next(error); }
}

async function search(req, res, next) {
  const q = searchText(req.query.q);
  if (q === null) return res.status(400).json({ message: 'q harus berupa teks maksimal 100 karakter.' });
  try {
    const where = q ? { [Op.or]: [
      { name: { [Op.iLike]: `%${q}%` } },
      { address: { [Op.iLike]: `%${q}%` } },
      { phone: { [Op.iLike]: `%${q}%` } }
    ] } : {};
    return res.json({ data: await ServiceCenter.findAll({ where, order: [['name', 'ASC']] }) });
  } catch (error) { return next(error); }
}

async function getById(req, res, next) {
  const id = positiveId(req.params.id);
  if (!id) return res.status(400).json({ message: 'ID pusat servis tidak valid.' });
  try {
    const data = await ServiceCenter.findByPk(id);
    return data ? res.json({ data }) : res.status(404).json({ message: 'Pusat servis tidak ditemukan.' });
  } catch (error) { return next(error); }
}

function validFields(body, partial = false) {
  const { name, address, phone } = body;
  if (!partial && (typeof name !== 'string' || typeof address !== 'string')) return false;
  if (name !== undefined && (typeof name !== 'string' || !name.trim() || name.trim().length > 150)) return false;
  if (address !== undefined && (typeof address !== 'string' || !address.trim() || address.trim().length > 255)) return false;
  if (phone !== undefined && phone !== null && (typeof phone !== 'string' || phone.length > 30)) return false;
  return true;
}

async function create(req, res, next) {
  const body = req.body || {};
  if (!validFields(body)) return res.status(400).json({ message: 'Nama dan alamat wajib diisi; panjang field tidak valid.' });
  try {
    const data = await ServiceCenter.create({ name: body.name.trim(), address: body.address.trim(), phone: body.phone?.trim() || null });
    return res.status(201).json({ message: 'Pusat servis berhasil dibuat.', data });
  } catch (error) { return next(error); }
}

async function update(req, res, next) {
  const id = positiveId(req.params.id);
  const body = req.body || {};
  if (!id) return res.status(400).json({ message: 'ID pusat servis tidak valid.' });
  if (!validFields(body, true) || !Object.keys(body).length) return res.status(400).json({ message: 'Data perubahan pusat servis tidak valid.' });
  try {
    const data = await ServiceCenter.findByPk(id);
    if (!data) return res.status(404).json({ message: 'Pusat servis tidak ditemukan.' });
    if (body.name !== undefined) data.name = body.name.trim();
    if (body.address !== undefined) data.address = body.address.trim();
    if (body.phone !== undefined) data.phone = body.phone?.trim() || null;
    await data.save();
    return res.json({ message: 'Pusat servis berhasil diperbarui.', data });
  } catch (error) { return next(error); }
}

async function remove(req, res, next) {
  const id = positiveId(req.params.id);
  if (!id) return res.status(400).json({ message: 'ID pusat servis tidak valid.' });
  try {
    const data = await ServiceCenter.findByPk(id);
    if (!data) return res.status(404).json({ message: 'Pusat servis tidak ditemukan.' });
    await data.destroy();
    return res.status(204).end();
  } catch (error) {
    if (error.name === 'SequelizeForeignKeyConstraintError') return res.status(409).json({ message: 'Pusat servis masih dipakai oleh tiket servis.' });
    return next(error);
  }
}

module.exports = { list, search, getById, create, update, remove };
