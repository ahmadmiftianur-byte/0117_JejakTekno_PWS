const { Op } = require('sequelize');
const { Category, Device } = require('../models');
const { positiveId, isDateOnly, searchText } = require('../utils/validation');

const ownWhere = (userId) => ({ user_id: userId });

function validBody(body, partial = false) {
  if (!partial && (!body.name || !body.brand || !body.category_id)) return false;
  if (body.name !== undefined && (typeof body.name !== 'string' || !body.name.trim() || body.name.trim().length > 150)) return false;
  if (body.brand !== undefined && (typeof body.brand !== 'string' || !body.brand.trim() || body.brand.trim().length > 100)) return false;
  if (body.category_id !== undefined && !positiveId(body.category_id)) return false;
  for (const key of ['model', 'serial_number']) {
    if (body[key] !== undefined && body[key] !== null && (typeof body[key] !== 'string' || body[key].length > 100)) return false;
  }
  if (body.purchase_date !== undefined && body.purchase_date !== null && !isDateOnly(body.purchase_date)) return false;
  return true;
}

async function list(req, res, next) {
  try {
    const data = await Device.findAll({ where: ownWhere(req.user.id), include: [{ model: Category, as: 'category' }], order: [['createdAt', 'DESC']] });
    return res.json({ data });
  } catch (error) { return next(error); }
}

async function search(req, res, next) {
  const q = searchText(req.query.q);
  if (q === null) return res.status(400).json({ message: 'q harus berupa teks maksimal 100 karakter.' });
  try {
    const where = { ...ownWhere(req.user.id) };
    if (q) where[Op.or] = ['name', 'brand', 'model', 'serial_number'].map((field) => ({ [field]: { [Op.iLike]: `%${q}%` } }));
    const data = await Device.findAll({ where, include: [{ model: Category, as: 'category' }], order: [['createdAt', 'DESC']] });
    return res.json({ data });
  } catch (error) { return next(error); }
}

async function getById(req, res, next) {
  const id = positiveId(req.params.id);
  if (!id) return res.status(400).json({ message: 'ID perangkat tidak valid.' });
  try {
    const data = await Device.findOne({ where: { id, ...ownWhere(req.user.id) }, include: [{ model: Category, as: 'category' }] });
    return data ? res.json({ data }) : res.status(404).json({ message: 'Perangkat tidak ditemukan.' });
  } catch (error) { return next(error); }
}

async function create(req, res, next) {
  const body = req.body || {};
  if (!validBody(body)) return res.status(400).json({ message: 'Nama, merek, kategori, atau format tanggal perangkat tidak valid.' });
  try {
    const category = await Category.findByPk(Number(body.category_id));
    if (!category) return res.status(400).json({ message: 'Kategori tidak ditemukan.' });
    const data = await Device.create({
      user_id: req.user.id,
      category_id: category.id,
      name: body.name.trim(),
      brand: body.brand.trim(),
      model: body.model?.trim() || null,
      serial_number: body.serial_number?.trim() || null,
      purchase_date: body.purchase_date || null
    });
    return res.status(201).json({ message: 'Perangkat berhasil ditambahkan.', data });
  } catch (error) { return next(error); }
}

async function update(req, res, next) {
  const id = positiveId(req.params.id);
  const body = req.body || {};
  if (!id) return res.status(400).json({ message: 'ID perangkat tidak valid.' });
  if (!validBody(body, true) || !Object.keys(body).length) return res.status(400).json({ message: 'Data perubahan perangkat tidak valid.' });
  try {
    const data = await Device.findOne({ where: { id, ...ownWhere(req.user.id) } });
    if (!data) return res.status(404).json({ message: 'Perangkat tidak ditemukan.' });
    if (body.category_id !== undefined) {
      const category = await Category.findByPk(Number(body.category_id));
      if (!category) return res.status(400).json({ message: 'Kategori tidak ditemukan.' });
      data.category_id = category.id;
    }
    for (const field of ['name', 'brand', 'model', 'serial_number', 'purchase_date']) {
      if (body[field] !== undefined) data[field] = typeof body[field] === 'string' ? body[field].trim() || null : body[field];
    }
    await data.save();
    return res.json({ message: 'Perangkat berhasil diperbarui.', data });
  } catch (error) { return next(error); }
}

async function remove(req, res, next) {
  const id = positiveId(req.params.id);
  if (!id) return res.status(400).json({ message: 'ID perangkat tidak valid.' });
  try {
    const data = await Device.findOne({ where: { id, ...ownWhere(req.user.id) } });
    if (!data) return res.status(404).json({ message: 'Perangkat tidak ditemukan.' });
    await data.destroy();
    return res.status(204).end();
  } catch (error) {
    if (error.name === 'SequelizeForeignKeyConstraintError') return res.status(409).json({ message: 'Perangkat yang memiliki garansi atau riwayat servis tidak dapat dihapus.' });
    return next(error);
  }
}

module.exports = { list, search, getById, create, update, remove };
