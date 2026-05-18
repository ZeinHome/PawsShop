# PawsShoop Project

## Расположение проекта
- **Основная директория**: `C:/Users/ZeinHome/Desktop/PawsShoop`
- **Клиент (Next.js)**: `C:/Users/ZeinHome/Desktop/PawsShoop/client`
- **Сервер (Express)**: `C:/Users/ZeinHome/Desktop/PawsShoop/server`

## Архитектура
- Frontend: Next.js 15 с Feature-Sliced Design (FSD)
- Backend: Express.js
- Язык общения: Русский

## Структура клиента
```
client/src/
├── app/           # Next.js App Router
├── widgets/       # Виджеты (Header, Footer, Cart)
├── features/      # Фичи (authentication, search, addToCartButton)
├── entities/      # Сущности (ProductItem)
└── shared/        # Общие компоненты, хуки, API
```

## Запуск
- Клиент: `cd client && npm run dev`
- Сервер: `cd server && npm run dev`
