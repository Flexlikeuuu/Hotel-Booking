# Grand Palace Hotel — Веб-приложение для автоматизации бронирования гостиничных номеров

Полнофункциональное клиент-серверное веб-приложение для автоматизации онлайн-бронирования гостиничных номеров, управления номерным фондом, обработки заявок гостей и просмотра аналитики отеля.

---

## Основной функционал

### Для гостей (клиентов)
- **Регистрация и авторизация** на базе JWT с шифрованием паролей (`bcryptjs`).
- **Каталог номеров** с поиском по тексту, фильтрацией (категория, цена, вместимость), сортировкой (по цене, рейтингу, вместимости) и пагинацией.
- **Детальная страница номера** с описанием, списком удобств, рейтингом и отзывами гостей.
- **Онлайн-бронирование** с автоматической проверкой доступности дат и расчётом итоговой стоимости.
- **Личный кабинет («Мои бронирования»)**: просмотр истории заказов, статусов (`pending`, `confirmed`, `completed`, `cancelled`), отмена брони и онлайн-оплата через эмулятор платёжного шлюза.
- **Мультивалютность и погода**: переключение валют (`USD`, `EUR`, `BYN`, `RUB`) с актуальным курсом и отображение текущей погоды в Минске.
- **Уведомления в реальном времени** (WebSockets / Socket.IO) при изменении статуса бронирования или добавлении отзывов.

### Для администратора
- **Управление номерным фондом (CRUD)**: создание, редактирование и удаление номеров, управление статусом доступности (`available` / `maintenance`).
- **Управление бронированиями**: просмотр всех заявок, фильтрация по статусам, сортировка, подтверждение, завершение, отмена и удаление бронирований.
- **Дашборд аналитики**: общая выручка, количество бронирований, клиентская база, статистика по статусам, самые популярные номера и последние заказы.

---

## Технологический стек

- **Frontend:** JavaScript (ES6+), React 18, Vite, React Router v6, HTML5, CSS3 (адаптивная вёрстка), Axios, Socket.IO Client, Lucide React.
- **Backend:** Node.js, Express.js, PostgreSQL (`pg`), JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, `express-validator`, Socket.IO, Axios, Morgan, CORS.
- **База данных:** PostgreSQL 16 (`backend/sql/init.sql` + автоматическое заполнение демо-данными при старте в `seedService.js`).
- **Сторонние интеграции:**
  - **Open-Meteo API** — текущая погода в локации отеля.
  - **Exchange Rates API** (`open.er-api.com`) — актуальные курсы валют.
  - **Симулятор платёжного шлюза** — обработка тестовой оплаты банковской картой.
- **Инфраструктура и инструменты:** Docker, Docker Compose, Nginx (reverse proxy для `/api/` и `/socket.io/`), Postman (`postman_collection.json`), Git.

---

## Структура проекта

```text
CursachProject/
├── docker-compose.yml          # Оркестрация контейнеров (postgres, backend, frontend)
├── .env.example                # Шаблон переменных окружения
├── .gitignore                  # Исключения Git
├── postman_collection.json     # Коллекция запросов для тестирования REST API в Postman
├── README.md                   # Документация проекта
│
├── backend/                    # Серверная часть (Node.js + Express)
│   ├── Dockerfile
│   ├── package.json
│   ├── .env.example
│   ├── sql/
│   │   └── init.sql            # SQL-схема таблиц и индексов PostgreSQL
│   └── src/
│       ├── index.js            # Точка входа HTTP-сервера и Socket.IO
│       ├── app.js              # Конфигурация Express, CORS и маршрутов
│       ├── config/             # Подключение к PostgreSQL и настройка Socket.IO
│       ├── controllers/        # Контроллеры (auth, rooms, bookings, reviews, external, stats)
│       ├── middleware/         # JWT-аутентификация, роли, валидация, обработка ошибок
│       ├── models/             # SQL-модели для работы с PostgreSQL
│       ├── routes/             # Маршруты REST API
│       └── services/           # Сервисы погоды, курсов валют и сидирования БД
│
└── frontend/                   # Клиентская часть (React + Vite)
    ├── Dockerfile              # Multi-stage сборка Vite + Nginx
    ├── nginx.conf              # Конфигурация Nginx и проксирование API/WebSockets
    ├── package.json
    ├── vite.config.js
    ├── index.html
    └── src/
        ├── main.jsx
        ├── App.jsx             # Маршрутизация и провайдеры контекста
        ├── index.css           # Адаптивные стили CSS3
        ├── api/                # Настройка Axios и Socket.IO клиента
        ├── context/            # AuthContext, SocketContext, CurrencyContext
        ├── components/         # Navbar, Footer, RoomCard, BookingModal, PaymentModal, Toast и др.
        └── pages/              # Страницы клиента и панели администратора
```

---

## Запуск проекта

### 1. Запуск в Docker (рекомендуемый способ)

Убедитесь, что запущен **Docker Desktop**, затем выполните в корне проекта:

```bash
docker-compose up --build
```

После запуска сервисы будут доступны по адресам:
- **Веб-приложение (Frontend / Nginx):** http://localhost:3000 (также порт `80`)
- **REST API (Backend):** http://localhost:5000/api/health
- **PostgreSQL:** порт `5432`

Остановка контейнеров:

```bash
docker-compose down
```

### 2. Локальный запуск (для разработки без Docker)

Требуются **Node.js (v18+)** и запущенный сервер **PostgreSQL** с базой данных `hotel_booking_db`.

1. **Backend:**
   ```bash
   cd backend
   npm install
   npm run dev
   ```
   При первом запуске таблицы и тестовые данные создаются автоматически.

2. **Frontend (в новом терминале):**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
   Клиентская часть откроется на http://localhost:3000.

---

## Тестовые учётные записи

При первом запуске база данных автоматически заполняется демо-номерами, отзывами и двумя аккаунтами (на странице входа также есть кнопки автозаполнения):

| Роль | E-mail | Пароль |
|---|---|---|
| **Администратор** | `admin@hotel.by` | `Admin123!` |
| **Клиент (Гость)** | `user@hotel.by` | `User123!` |

---

## REST API и тестирование в Postman

В корне репозитория находится готовая коллекция **`postman_collection.json`**. Импортируйте её в Postman для тестирования всех эндпоинтов:

- `POST /api/auth/register` — регистрация пользователя
- `POST /api/auth/login` — вход и получение JWT
- `GET /api/auth/me` — профиль текущего пользователя
- `GET /api/rooms` — список номеров (поиск, фильтрация, сортировка, пагинация)
- `GET /api/rooms/:id` — детальная информация о номере и отзывы
- `POST /api/rooms`, `PUT /api/rooms/:id`, `DELETE /api/rooms/:id` — CRUD номеров (Admin)
- `POST /api/bookings` — создание бронирования
- `GET /api/bookings/my` — бронирования текущего пользователя
- `GET /api/bookings` — все бронирования (Admin)
- `PUT /api/bookings/:id/status` — обновление статуса бронирования
- `DELETE /api/bookings/:id` — удаление бронирования (Admin)
- `GET /api/rooms/:roomId/reviews`, `POST /api/rooms/:roomId/reviews`, `DELETE /api/reviews/:id` — отзывы
- `GET /api/external/weather`, `GET /api/external/rates`, `POST /api/external/payment-simulate` — внешние интеграции
- `GET /api/stats/dashboard` — аналитика для панели администратора
