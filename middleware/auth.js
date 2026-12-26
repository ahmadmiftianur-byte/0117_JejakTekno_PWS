const jwt = require('jsonwebtoken');
const { User } = require('../models');

async function authenticate(req, res, next) {
  const authorization = req.get('authorization') || '';
  const match = authorization.match(/^Bearer\s+(.+)$/i);
  if (!match) return res.status(401).json({ message: 'Access token Bearer diperlukan.' });
  if (!process.env.JWT_SECRET) return res.status(500).json({ message: 'JWT_SECRET belum dikonfigurasi.' });

  try {
    const payload = jwt.verify(match[1], process.env.JWT_SECRET, { algorithms: ['HS256'] });
    if (payload.type !== 'access') return res.status(401).json({ message: 'Jenis token tidak sesuai.' });
    const user = await User.findByPk(payload.sub);
    if (!user) return res.status(401).json({ message: 'Akun tidak aktif atau tidak ditemukan.' });
    req.user = user;
    return next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'Access token tidak valid atau kedaluwarsa.' });
    }
    return next(error);
  }
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ message: 'Login diperlukan.' });
    if (!roles.includes(req.user.role)) return res.status(403).json({ message: 'Kamu tidak memiliki izin untuk tindakan ini.' });
    return next();
  };
}

module.exports = { authenticate, requireRole };
