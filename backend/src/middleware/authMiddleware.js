const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'hotel_super_secret_jwt_key_2026';

const authenticate = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      message: 'Доступ запрещен: токен авторизации не предоставлен',
    });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded; // { id, email, role, username }
    next();
  } catch (err) {
    return res.status(401).json({
      success: false,
      message: 'Недействительный или истекший токен сессии',
      error: err.message,
    });
  }
};

const requireAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Доступ ограничен: требуются права администратора',
    });
  }
  next();
};

module.exports = {
  authenticate,
  requireAdmin,
  JWT_SECRET,
};

