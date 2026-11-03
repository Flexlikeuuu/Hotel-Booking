const { check, validationResult } = require('express-validator');

const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const errorDetails = errors.array().map((err) => ({
      field: err.path || err.param,
      message: err.msg,
    }));
    return res.status(400).json({
      success: false,
      message: 'Ошибка валидации входящих данных',
      errors: errorDetails,
    });
  }
  next();
};

const registerValidation = [
  check('username')
    .trim()
    .notEmpty()
    .withMessage('Имя пользователя обязательно для заполнения')
    .isLength({ min: 2, max: 100 })
    .withMessage('Имя пользователя должно содержать от 2 до 100 символов'),
  check('email')
    .trim()
    .notEmpty()
    .withMessage('Email обязателен для заполнения')
    .isEmail()
    .withMessage('Укажите корректный адрес электронной почты')
    .normalizeEmail(),
  check('password')
    .notEmpty()
    .withMessage('Пароль обязателен')
    .isLength({ min: 6 })
    .withMessage('Пароль должен содержать минимум 6 символов'),
  check('phone')
    .optional({ checkFalsy: true })
    .trim()
    .matches(/^[+]?[0-9\s\-()]{7,25}$/)
    .withMessage('Неверный формат номера телефона'),
  handleValidationErrors,
];

const loginValidation = [
  check('email')
    .trim()
    .notEmpty()
    .withMessage('Email обязателен')
    .isEmail()
    .withMessage('Укажите корректный адрес электронной почты')
    .normalizeEmail(),
  check('password').notEmpty().withMessage('Пароль обязателен'),
  handleValidationErrors,
];

const roomValidation = [
  check('title')
    .trim()
    .notEmpty()
    .withMessage('Название номера обязательно')
    .isLength({ min: 3, max: 200 })
    .withMessage('Название должно содержать от 3 до 200 символов'),
  check('room_type')
    .isIn(['standard', 'deluxe', 'suite', 'family', 'presidential'])
    .withMessage('Недопустимый тип номера (допустимы: standard, deluxe, suite, family, presidential)'),
  check('description')
    .trim()
    .notEmpty()
    .withMessage('Описание номера обязательно')
    .isLength({ min: 10 })
    .withMessage('Описание должно содержать не менее 10 символов'),
  check('price_per_night')
    .isFloat({ min: 1 })
    .withMessage('Цена за сутки должна быть положительным числом больше 0'),
  check('capacity')
    .isInt({ min: 1, max: 10 })
    .withMessage('Вместимость номера должна быть от 1 до 10 человек'),
  check('image_url')
    .trim()
    .notEmpty()
    .withMessage('Ссылка на изображение обязательна')
    .isURL()
    .withMessage('Укажите корректную ссылку на изображение номера'),
  handleValidationErrors,
];

const bookingValidation = [
  check('room_id')
    .isInt({ min: 1 })
    .withMessage('Идентификатор номера должен быть целым положительным числом'),
  check('check_in')
    .isISO8601()
    .toDate()
    .withMessage('Дата заезда должна быть в формате YYYY-MM-DD'),
  check('check_out')
    .isISO8601()
    .toDate()
    .withMessage('Дата выезда должна быть в формате YYYY-MM-DD')
    .custom((checkOutDate, { req }) => {
      const checkInDate = new Date(req.body.check_in);
      if (checkOutDate <= checkInDate) {
        throw new Error('Дата выезда должна быть позже даты заезда минимум на 1 сутки');
      }
      return true;
    }),
  check('guests_count')
    .isInt({ min: 1, max: 10 })
    .withMessage('Количество гостей должно быть от 1 до 10'),
  handleValidationErrors,
];

const reviewValidation = [
  check('rating')
    .isInt({ min: 1, max: 5 })
    .withMessage('Оценка должна быть целым числом от 1 до 5'),
  check('comment')
    .trim()
    .notEmpty()
    .withMessage('Текст отзыва обязателен')
    .isLength({ min: 3, max: 1000 })
    .withMessage('Отзыв должен быть от 3 до 1000 символов'),
  handleValidationErrors,
];

module.exports = {
  handleValidationErrors,
  registerValidation,
  loginValidation,
  roomValidation,
  bookingValidation,
  reviewValidation,
};

