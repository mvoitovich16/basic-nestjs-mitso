# Лабораторная 11 / NestJS (MITSO)

Отдельный репозиторий: https://github.com/mvoitovich16/basic-nestjs-mitso  
Ветка под задание: `task8/nestjs` (совпадает по коду с `main` на момент публикации).

Проект - миграция Express-сервиса на NestJS, при этом сохранены PostgreSQL, Prisma, JWT auth, Docker и прежний REST API.

## Что сделано

- NestJS-приложение как отдельный репозиторий `basic-nestjs-mitso`;
- сохранены маршруты `/users`, `/posts`, `/comments`, связанные маршруты и `POST /login`;
- все маршруты, кроме `/` и `/login`, защищены глобальным JWT guard;
- при старте автоматически создается администратор `admin/admin`, если его нет в БД;
- пользователи, посты и комментарии теперь работают через Nest modules/controllers/services;
- Prisma и существующие миграции перенесены без изменения схемы данных;
- добавлены глобальный exception filter и request logging с маскировкой `password` и `token`;
- добавлен env-переключатель `USE_FASTIFY`, который запускает Nest либо на Express adapter, либо на Fastify adapter;
- сохранен Docker Compose со связкой `app + postgres + pgAdmin`.

## Структура Nest

Основные части проекта:

- `src/main.ts` - bootstrap и переключение Express/Fastify
- `src/app.module.ts` - корневой модуль
- `src/auth` - логин, JWT и auth service
- `src/admins` - поиск и автосоздание администратора
- `src/users`, `src/posts`, `src/comments` - Nest-модули для ресурсов
- `src/prisma` - Prisma service/module
- `src/common` - guard, filter, logger, config, decorators

## Как запустить локально

```cmd
cd C:\Users\User\Desktop\nodeJS\lab11
npm install
npm run db:migrate
npm run build
npm run start:prod
```

По умолчанию приложение стартует на Express adapter.

Чтобы запустить на Fastify adapter:

```cmd
cd C:\Users\User\Desktop\nodeJS\lab11
set USE_FASTIFY=true
npm run start:prod
```

## Как запустить через Docker

```cmd
cd C:\Users\User\Desktop\nodeJS\lab11
docker compose up --build
```

После запуска будут доступны:

- приложение: `http://localhost:4000`
- pgAdmin: `http://localhost:5050`
- PostgreSQL: `localhost:5432`

Миграции Prisma в контейнере `app` применяются автоматически.

## Переменные окружения

Основные переменные лежат в `.env`:

- `PORT=4000`
- `USE_FASTIFY=false`
- `JWT_SECRET_KEY=secret-key`
- `POSTGRES_HOST=localhost`
- `POSTGRES_PORT=5432`
- `POSTGRES_DB=blog_db`
- `POSTGRES_USER=postgres`
- `POSTGRES_PASSWORD=postgres`
- `DATABASE_URL=postgresql://postgres:postgres@localhost:5432/blog_db?schema=public`
- `PGADMIN_DEFAULT_EMAIL=admin@example.com`
- `PGADMIN_DEFAULT_PASSWORD=admin`

## Как получить JWT

```cmd
curl -X POST http://localhost:4000/login ^
  -H "Content-Type: application/json" ^
  -d "{\"login\":\"admin\",\"password\":\"admin\"}"
```

Ответ:

```json
{"token":"<jwt_token>"}
```

## Как отправлять защищенные запросы

```cmd
curl http://localhost:4000/users ^
  -H "Authorization: Bearer <jwt_token>"
```

Ожидаемое поведение:

- без токена: `401`
- с невалидным токеном: `401`
- с валидным JWT на несуществующего admin: `403`
- с валидным JWT: `200`

## Бенчмарк Express vs Fastify

Нагрузочный тест проводился на защищенном `GET /users` через `autocannon`:

```cmd
npx autocannon -d 10 -c 20 -H "Authorization: Bearer <jwt_token>" http://localhost:4000/users
```

Результаты одного прогона на этой машине:

- Nest + Express: `2299.4 req/sec`, средняя latency `8.20 ms`
- Nest + Fastify: `2875.6 req/sec`, средняя latency `6.46 ms`

Вывод: в этом проекте Fastify показал примерно на `25%` больше запросов в секунду и более низкую среднюю задержку.

## Что проверить перед защитой

```cmd
cd C:\Users\User\Desktop\nodeJS\lab11
npm run lint
npm run build
docker compose up --build
```

Подробный пошаговый сценарий защиты находится в `DEFENSE_GUIDE.md`.

## Как остановить контейнеры

```cmd
docker compose down
```

Полностью удалить контейнеры вместе с volumes:

```cmd
docker compose down -v
```
