# Заметки для защиты лабораторной 11

## Суть лабы

Это миграция `lab10` с Express на NestJS при сохранении поведения API:

- PostgreSQL и Prisma остались
- JWT auth остался
- Docker workflow остался
- маршруты сохранены
- внутренняя структура теперь через Nest modules / controllers / services
- есть переключение между Express adapter и Fastify adapter

## Что быстро открыть

- `src/main.ts`
- `src/app.module.ts`
- `src/common/guards/jwt-auth.guard.ts`
- `src/common/filters/http-exception.filter.ts`
- `src/prisma/prisma.service.ts`
- `src/auth`
- `src/admins`
- `README.md`

## Порядок показа

### 1. Запуск

```cmd
cd C:\Users\User\Desktop\nodeJS\lab11
docker compose up --build
```

После запуска проверить:

- `http://localhost:4000`
- `http://localhost:5050`

### 2. Показать compose-сервисы

```cmd
docker compose ps
```

Ожидаемо:

- `lab11-app`
- `lab11-postgres`
- `lab11-pgadmin`

### 3. Показать `/login`

```cmd
curl -s -X POST http://localhost:4000/login -H "Content-Type: application/json" -d "{\"login\":\"admin\",\"password\":\"admin\"}"
```

Проверить, что приходит JWT token.

### 4. Показать `401`

```cmd
curl -i http://localhost:4000/users
```

Ожидаемо: `401`.

### 5. Показать доступ с валидным JWT

```cmd
curl -s http://localhost:4000/users -H "Authorization: Bearer JWT_TOKEN"
```

Ожидаемо: `200`.

### 6. Показать `403`

Если попросят именно этот кейс, открыть `src/common/guards/jwt-auth.guard.ts` и показать, что после проверки подписи токена идет поиск администратора в БД.

### 7. Показать хеширование пароля

Создать пользователя:

```cmd
curl -s -X POST http://localhost:4000/users -H "Authorization: Bearer JWT_TOKEN" -H "Content-Type: application/json" -d "{\"email\":\"user1@example.com\",\"name\":\"User One\",\"password\":\"plain-pass\"}"
```

Потом показать в pgAdmin или `psql`, что пароль в таблице `users` хранится как bcrypt hash.

### 8. Показать данные в PostgreSQL

```cmd
curl -s http://localhost:4000/users -H "Authorization: Bearer JWT_TOKEN"
```

Дополнительно можно открыть таблицы:

- `users`
- `posts`
- `comments`
- `admins`

### 9. Показать Prisma и миграции

Открыть:

- `prisma/schema.prisma`
- `prisma/migrations`

### 10. Показать архитектуру Nest

Открыть и коротко пройтись по ролям файлов:

- `main.ts` - bootstrap
- `app.module.ts` - сборка модулей
- `controller` - HTTP слой
- `service` - бизнес-логика
- `PrismaService` - доступ к БД
- `JwtAuthGuard` - защита маршрутов
- `HttpExceptionFilter` - единая обработка ошибок

### 11. Показать переключение Express / Fastify

Открыть `.env`:

```env
USE_FASTIFY=false
```

Смысл: тот же Nest-проект может стартовать через два разных адаптера.

### 12. Показать benchmark

Команда:

```cmd
npx autocannon -d 10 -c 20 -H "Authorization: Bearer JWT_TOKEN" http://localhost:4000/users
```

Готовые результаты прогона:

- Nest + Express: `2299.4 req/sec`, latency `8.20 ms`
- Nest + Fastify: `2875.6 req/sec`, latency `6.46 ms`

### 13. Показать логи

После любого запроса открыть:

- `logs/app.log`
- `logs/error.log`

Обратить внимание, что `password` и `token` маскируются.

### 14. Показать pgAdmin

Открыть:

- `http://localhost:5050`

Вход:

- email: `admin@example.com`
- password: `admin`

Если нужен сервер:

- Host name: `postgres`
- Port: `5432`
- Username: `postgres`
- Password: `postgres`
- Database: `blog_db`

## Что иметь в виду при объяснении

- API сохранен относительно `lab10`
- Nest здесь использован как архитектурный слой поверх того же поведения
- Prisma подключена через сервис и lifecycle hooks
- администратор создается автоматически при старте
- Fastify в этом проекте показал лучший результат по benchmark

## Финальная проверка

```cmd
cd C:\Users\User\Desktop\nodeJS\lab11
npm run lint
npm run build
docker compose up --build
```
