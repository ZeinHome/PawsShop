# План улучшения аутентификации

## Дата создания: 2026-05-02

---

## 🔐 Архитектура

### Две отдельные системы пользователей

#### 1. Админы (для админ-панели)
**Модель:** `Admin`
**База данных:** MongoDB (та же, что товары)
**Коллекция:** `admins`

```javascript
{
  _id: ObjectId,
  username: String,
  email: String,
  password: String, // bcrypt hash
  role: 'admin', // только админы, без менеджеров
  createdAt: Date,
  lastLogin: Date,
  isActive: Boolean
}
```

**Где используется:**
- Админ-панель (http://localhost:3001)
- Управление товарами, категориями
- Полный доступ ко всем функциям

---

#### 2. Клиенты (для интернет-магазина)
**Модель:** `User` или `Customer`
**База данных:** MongoDB (та же)
**Коллекция:** `users` или `customers`

```javascript
{
  _id: ObjectId,
  email: String,
  password: String, // bcrypt hash
  firstName: String,
  lastName: String,
  phone: String,
  addresses: [{
    street: String,
    city: String,
    postalCode: String,
    isDefault: Boolean
  }],
  orders: [ObjectId], // ссылки на заказы
  createdAt: Date,
  lastLogin: Date
}
```

**Где используется:**
- Клиентская часть (http://localhost:3000)
- Регистрация, вход, профиль
- Оформление заказов, история покупок

---

## 🚀 Backend (Express + MongoDB)

### Структура API

```
server/
├── models/
│   ├── Admin.js          # Модель админа
│   ├── User.js           # Модель клиента
│   ├── Product.js
│   └── Category.js
├── middleware/
│   ├── adminAuth.js      # JWT проверка для админов
│   ├── userAuth.js       # JWT проверка для клиентов
│   └── rateLimiter.js
├── routes/
│   ├── admin/
│   │   ├── auth.routes.js    # /api/admin/auth/*
│   │   ├── product.routes.js # /api/admin/products/*
│   │   └── category.routes.js
│   └── client/
│       ├── auth.routes.js    # /api/auth/*
│       ├── profile.routes.js # /api/profile/*
│       └── orders.routes.js
└── controllers/
    ├── adminAuth.controller.js
    └── userAuth.controller.js
```

---

## 📡 API Endpoints

### Админ-панель

#### Аутентификация админов
```
POST   /api/admin/auth/login      - Вход админа
POST   /api/admin/auth/refresh    - Обновление токена
POST   /api/admin/auth/logout     - Выход
GET    /api/admin/auth/me         - Текущий админ
```

#### Управление товарами (защищено adminAuth)
```
GET    /api/admin/products        - Список товаров
POST   /api/admin/products        - Создать товар
PUT    /api/admin/products/:id    - Обновить товар
DELETE /api/admin/products/:id    - Удалить товар
```

#### Управление категориями (защищено adminAuth)
```
GET    /api/admin/categories      - Список категорий
PUT    /api/admin/categories/:id  - Обновить категорию
```

---

### Клиентская часть

#### Аутентификация клиентов
```
POST   /api/auth/register         - Регистрация
POST   /api/auth/login            - Вход
POST   /api/auth/refresh          - Обновление токена
POST   /api/auth/logout           - Выход
POST   /api/auth/forgot-password  - Восстановление пароля
```

#### Профиль клиента (защищено userAuth)
```
GET    /api/profile               - Данные профиля
PUT    /api/profile               - Обновить профиль
GET    /api/profile/orders        - История заказов
```

#### Публичные endpoints (без авторизации)
```
GET    /api/products              - Каталог товаров
GET    /api/products/:slug        - Товар по slug
GET    /api/categories            - Категории
```

---

## 🔒 Безопасность

### JWT Токены

#### Для админов
```javascript
{
  adminId: "...",
  role: "admin",
  exp: 15 минут (access token)
}
```

#### Для клиентов
```javascript
{
  userId: "...",
  email: "...",
  exp: 15 минут (access token)
}
```

### Хранение токенов

**Админ-панель:**
- Access token: httpOnly cookie
- Refresh token: httpOnly cookie (7 дней)

**Клиент:**
- Access token: httpOnly cookie
- Refresh token: httpOnly cookie (30 дней)

### Защита

- ✅ Bcrypt для паролей (10 rounds)
- ✅ JWT с коротким временем жизни
- ✅ HttpOnly cookies (защита от XSS)
- ✅ CSRF токены
- ✅ Rate limiting на login endpoints (5 попыток / 15 минут)
- ✅ Разные секретные ключи для админов и клиентов

---

## 🎨 Frontend

### Админ-панель (Next.js)

**Изменения:**
1. Заменить `AuthProvider` на полноценный с JWT
2. Обновить `lib/api.js` - автоматическая отправка токенов
3. Обработка 401 ошибок - автообновление токена или редирект
4. Страница логина - отправка на backend

**Файлы:**
```
admin-panel/
├── contexts/
│   └── AuthContext.js        # JWT auth context
├── lib/
│   └── api.js                # Axios с interceptors
└── app/
    └── login/page.js         # Обновленная форма
```

---

### Клиент (Next.js)

**Новые страницы:**
```
client/src/app/[locale]/
├── login/page.jsx            # Вход
├── register/page.jsx         # Регистрация
├── profile/
│   ├── page.jsx              # Профиль
│   └── orders/page.jsx       # История заказов
└── forgot-password/page.jsx  # Восстановление пароля
```

**Компоненты:**
```
client/src/widgets/
├── AuthModal/                # Модальное окно входа/регистрации
└── UserMenu/                 # Меню пользователя в Header
```

---

## 📝 Создание первого админа

### Вариант 1: Скрипт seed
```bash
cd server
node scripts/createAdmin.js
# Введите username, email, password
```

### Вариант 2: Напрямую в MongoDB
```javascript
// Использовать bcrypt для хеширования пароля
// Вставить документ в коллекцию admins
```

### Вариант 3: Временный endpoint
```
POST /api/admin/setup
Body: { username, email, password }
// Работает только если в БД нет админов
// После создания первого админа - отключается
```

---

## 🚦 Этапы реализации

### Этап 1: Backend Auth (2-3 часа)
1. Создать модели Admin и User
2. Реализовать JWT middleware
3. Создать auth endpoints для админов
4. Защитить существующие admin endpoints
5. Создать скрипт для первого админа

### Этап 2: Админ-панель (1-2 часа)
1. Обновить AuthContext с JWT
2. Обновить API клиент (interceptors)
3. Обновить страницу логина
4. Тестирование

### Этап 3: Клиентская auth (3-4 часа)
1. Создать auth endpoints для клиентов
2. Создать страницы регистрации/входа
3. Создать профиль пользователя
4. Интегрировать с корзиной и заказами

---

## ⚠️ Важные замечания

1. **Разделение ответственности:**
   - Админы НЕ могут войти в клиентскую часть
   - Клиенты НЕ могут войти в админ-панель
   - Разные JWT секреты для каждой системы

2. **Безопасность:**
   - Никогда не хранить пароли в открытом виде
   - Использовать HTTPS в production
   - Регулярно обновлять зависимости

3. **Масштабирование:**
   - В будущем можно добавить роли для админов (super-admin, moderator)
   - Для клиентов можно добавить уровни (VIP, обычный)

---

## 📚 Зависимости

### Backend
```json
{
  "bcryptjs": "^2.4.3",
  "jsonwebtoken": "^9.0.2",
  "cookie-parser": "^1.4.6",
  "express-rate-limit": "^7.1.5"
}
```

### Frontend (обе части)
```json
{
  "js-cookie": "^3.0.5"
}
```

---

## 🎯 Итог

После реализации:
- ✅ Безопасная аутентификация для админов
- ✅ Отдельная система для клиентов
- ✅ JWT токены с автообновлением
- ✅ Защита всех критичных endpoints
- ✅ Соответствие best practices безопасности

**Время реализации:** 6-9 часов
**Приоритет:** Высокий (для production обязательно)
