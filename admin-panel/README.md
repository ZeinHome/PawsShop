# PawsShoop Admin Panel

Админ-панель для управления товарами интернет-магазина PawsShoop.

## Технологии

- **Next.js 15** (App Router)
- **JavaScript** (без TypeScript)
- **Tailwind CSS**
- **Fetch API** для работы с backend

## Структура проекта

```
admin-new/
├── app/
│   ├── page.js                    # Dashboard (главная страница)
│   ├── layout.js                  # Корневой layout
│   ├── globals.css                # Глобальные стили
│   └── products/
│       ├── page.js                # Список товаров
│       ├── create/
│       │   └── page.js            # Создание товара
│       └── [id]/
│           └── page.js            # Редактирование товара
├── components/
│   ├── ProductForm.js             # Форма товара (создание/редактирование)
│   └── ProductList.js             # Таблица со списком товаров
├── lib/
│   └── api.js                     # API клиент для работы с backend
└── styles/
    └── globals.css                # Дополнительные стили (если нужны)
```

## Запуск проекта

### Установка зависимостей

```bash
npm install
```

### Запуск в режиме разработки

```bash
npm run dev
```

Приложение будет доступно по адресу: http://localhost:3000

### Сборка для production

```bash
npm run build
npm start
```

## API Backend

Админка работает с backend API по адресу: `http://localhost:5000/api`

### Endpoints

- `GET /api/products` - получить список товаров
- `GET /api/products/:id` - получить товар по ID
- `POST /api/products` - создать товар
- `PUT /api/products/:id` - обновить товар
- `DELETE /api/products/:id` - удалить товар

### Формат данных товара

```json
{
  "id": "1",
  "name": "Название товара",
  "description": "Описание товара",
  "price": 1000,
  "category": "Категория",
  "variants": [{
    "sku": "VARIANT-SKU",
    "availability": "in_stock"
  }],
  "image": "https://example.com/image.jpg"
}
```

## Функционал

### Dashboard (/)
- Обзор основных разделов
- Быстрые действия (создать товар, перейти к списку)

### Список товаров (/products)
- Просмотр всех товаров в виде таблицы
- Удаление товаров
- Переход к редактированию
- Кнопка создания нового товара

### Создание товара (/products/create)
- Форма для добавления нового товара
- Валидация полей
- Автоматический редирект после создания

### Редактирование товара (/products/[id])
- Форма с предзаполненными данными
- Обновление информации о товаре
- Автоматический редирект после сохранения

## Особенности реализации

- **Client Components** - все страницы с формами используют `'use client'`
- **Fetch API** - нативный fetch без дополнительных библиотек
- **Error Handling** - обработка ошибок на уровне компонентов
- **Loading States** - индикаторы загрузки для всех асинхронных операций
- **Responsive Design** - адаптивная верстка с Tailwind CSS

## Расширение функционала

Для добавления новых разделов (заказы, клиенты и т.д.):

1. Создайте новую директорию в `app/`
2. Добавьте `page.js` для основной страницы
3. Создайте необходимые компоненты в `components/`
4. Добавьте API методы в `lib/api.js`
5. Обновите dashboard (`app/page.js`) с новыми ссылками

## Требования

- Node.js 18+
- Backend API должен быть запущен на `http://localhost:5000`
