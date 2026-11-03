const notFound = (req, res, next) => {
  const error = new Error(`Маршрут не найден: ${req.originalUrl}`);
  res.status(404);
  next(error);
};

const errorHandler = (err, req, res, next) => {
  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  console.error(`🚨 [Error ${statusCode}]: ${err.message}`, err.stack);

  res.status(statusCode).json({
    success: false,
    message: err.message || 'Внутренняя ошибка сервера',
    stack: process.env.NODE_ENV === 'production' ? null : err.stack,
  });
};

module.exports = {
  notFound,
  errorHandler,
};

