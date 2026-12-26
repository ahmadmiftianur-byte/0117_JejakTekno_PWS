const { Op } = require('sequelize');
const { Category } = require('../models');
const { positiveId, searchText } = require('../utils/validation');

async function list(req, res, next) {
  try {
    const data = await Category.findAll({ order: [['name', 'ASC']] });
    return res.json({ data });
  } catch (error) { return next(error); }
}

async function search(req, res, next) {
  const q = searchText(req.query.q);
  if (q === null) return res.status(400).json({ message: 'q harus berupa teks maksimal 100 karakter.' });
  try {
    const where = q ? { [Op.or]: [{ name: { [Op.iLike]: `%${q}%` } }, { description: { [Op.iLike]: `%${q}%` } }] } : {};
    return res.json({ data: await Category.findAll({ where, order: [['name', 'ASC']] }) });
  } catch (error) { return next(error); }
}

async function getById(req, res, next) {
  const id = positiveId(req.params.id);
  if (!id) return res.status(400).json({ message: 'ID kategori tidak valid.' });
  try {
    const data = await Category.findByPk(id);
    return data ? res.json({ data }) : res.status(404).json({ message: 'Kategori tidak ditemukan.' });
  } catch (error) { return next(error); }
}

async function create(req, res, next) {
  const { name, description = null } = req.body || {};
  if (typeof name !== 'string' || !name.trim() || name.trim().length > 100 ||
      (description !== null && typeof description !== 'string')) {
    return res.status(400).json({ message: 'Nama kategori wajib diisi (maksimal 100 karakter); deskripsi harus berupa teks.' });
  }
  try {
    const data = await Category.create({ name: name.trim(), description: description?.trim() || null });
    return res.status(201).json({ message: 'Kategori berhasil dibuat.', data });
  } catch (error) {
    if (error.name === 'SequelizeUniqueConstraintError') return res.status(409).json({ message: 'Nama kategori sudah digunakan.' });
    return next(error);
  }
}

async function update(req, res, next) {
  const id = positiveId(req.params.id);
  const { name, description } = req.body || {};
  if (!id) return res.status(400).json({ message: 'ID kategori tidak valid.' });
  if ((name !== undefined && (typeof name !== 'string' || !name.trim() || name.trim().length > 100)) ||
      (description !== undefined && description !== null && typeof description !== 'string')) {
    return res.status(400).json({ message: 'Nama atau deskripsi kategori tidak valid.' });
  }
  if (name === undefined && description === undefined) return res.status(400).json({ message: 'Minimal satu field harus diubah.' });
  try {
    const data = await Category.findByPk(id);
    if (!data) return res.status(404).json({ message: 'Kategori tidak ditemukan.' });
    if (name !== undefined) data.name = name.trim();
    if (description !== undefined) data.description = description?.trim() || null;
    await data.save();
    return res.json({ message: 'Kategori berhasil diperbarui.', data });
  } catch (error) {
    if (error.name === 'SequelizeUniqueConstraintError') return res.status(409).json({ message: 'Nama kategori sudah digunakan.' });
    return next(error);
  }
}

async function remove(req, res, next) {
  const id = positiveId(req.params.id);
  if (!id) return res.status(400).json({ message: 'ID kategori tidak valid.' });
  try {
    const data = await Category.findByPk(id);
    if (!data) return res.status(404).json({ message: 'Kategori tidak ditemukan.' });
    await data.destroy();
    return res.status(204).end();
  } catch (error) {
    if (error.name === 'SequelizeForeignKeyConstraintError') return res.status(409).json({ message: 'Kategori masih dipakai oleh perangkat.' });
    return next(error);
  }
}

module.exports = { list, search, getById, create, update, remove };
