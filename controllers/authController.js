const bcrypt = require('bcrypt');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const { User, RefreshToken } = require('../models');

function publicUser(user) {
  return { id: user.id, name: user.name, email: user.email, role: user.role };
}

function signAccessToken(user) {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    throw new Error('JWT_SECRET harus berisi minimal 32 karakter.');
  }
  return jwt.sign(
    { sub: String(user.id), type: 'access' },
    process.env.JWT_SECRET,
    { algorithm: 'HS256', expiresIn: process.env.JWT_EXPIRES || '15m' }
  );
}

function signRefreshToken(user) {
  if (!process.env.JWT_REFRESH_SECRET || process.env.JWT_REFRESH_SECRET.length < 32) {
    throw new Error('JWT_REFRESH_SECRET harus berisi minimal 32 karakter.');
  }
  return jwt.sign(
    { sub: String(user.id), type: 'refresh', jti: crypto.randomUUID() },
    process.env.JWT_REFRESH_SECRET,
    { algorithm: 'HS256', expiresIn: process.env.JWT_REFRESH_EXPIRES || '7d' }
  );
}

function tokenHash(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

async function createTokenPair(user) {
  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user);
  const decoded = jwt.decode(refreshToken);

  await RefreshToken.create({
    user_id: user.id,
    token_hash: tokenHash(refreshToken),
    expires_at: new Date(decoded.exp * 1000)
  });

  return { access_token: accessToken, refresh_token: refreshToken, token_type: 'Bearer' };
}

async function register(req, res, next) {
  try {
    const { name, email, password } = req.body || {};
    if (typeof name !== 'string' || !name.trim() || name.trim().length > 100 ||
        typeof email !== 'string' || email.length > 254 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
        typeof password !== 'string' || password.length < 8 || Buffer.byteLength(password, 'utf8') > 72) {
      return res.status(400).json({ message: 'Nama, email valid, dan password 8 karakter atau lebih diperlukan (maksimal 72 byte).' });
    }

    const user = await User.create({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password_hash: await bcrypt.hash(password, 12),
      role: 'user'
    });
    return res.status(201).json({ message: 'Registrasi berhasil', data: publicUser(user) });
  } catch (error) {
    if (error.name === 'SequelizeUniqueConstraintError') return res.status(409).json({ message: 'Email sudah terdaftar.' });
    return next(error);
  }
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body || {};
    if (typeof email !== 'string' || typeof password !== 'string' || Buffer.byteLength(password, 'utf8') > 72) {
      return res.status(400).json({ message: 'Email dan password wajib diisi.' });
    }

    const user = await User.unscoped().findOne({ where: { email: email.trim().toLowerCase() } });
    if (!user || !await bcrypt.compare(password, user.password_hash)) {
      return res.status(401).json({ message: 'Email atau password salah.' });
    }

    const tokens = await createTokenPair(user);
    return res.json({ message: 'Login berhasil', data: publicUser(user), ...tokens });
  } catch (error) { return next(error); }
}

async function refresh(req, res, next) {
  try {
    const token = req.body && req.body.refresh_token;
    if (typeof token !== 'string' || !process.env.JWT_REFRESH_SECRET) {
      return res.status(401).json({ message: 'Refresh token tidak valid.' });
    }

    let payload;
    try {
      payload = jwt.verify(token, process.env.JWT_REFRESH_SECRET, { algorithms: ['HS256'] });
    } catch {
      return res.status(401).json({ message: 'Refresh token tidak valid atau kedaluwarsa.' });
    }
    if (payload.type !== 'refresh') return res.status(401).json({ message: 'Jenis token tidak sesuai.' });

    const storedToken = await RefreshToken.findOne({ where: { token_hash: tokenHash(token), revoked_at: null } });
    if (!storedToken || storedToken.expires_at <= new Date()) {
      return res.status(401).json({ message: 'Refresh token sudah tidak aktif.' });
    }

    const user = await User.findByPk(payload.sub);
    if (!user) return res.status(401).json({ message: 'Akun tidak ditemukan.' });

    await storedToken.update({ revoked_at: new Date() });
    const tokens = await createTokenPair(user);
    return res.json({ message: 'Token berhasil diperbarui', ...tokens });
  } catch (error) { return next(error); }
}

async function logout(req, res, next) {
  try {
    const token = req.body && req.body.refresh_token;
    if (typeof token === 'string' && process.env.JWT_REFRESH_SECRET) {
      try {
        jwt.verify(token, process.env.JWT_REFRESH_SECRET, { algorithms: ['HS256'] });
        await RefreshToken.update(
          { revoked_at: new Date() },
          { where: { token_hash: tokenHash(token), revoked_at: null } }
        );
      } catch {
        // Logout tetap sukses bila token sudah kedaluwarsa atau tidak valid.
      }
    }
    return res.json({ message: 'Logout berhasil. Hapus access token dari aplikasi klien.' });
  } catch (error) { return next(error); }
}

module.exports = { register, login, refresh, logout };
