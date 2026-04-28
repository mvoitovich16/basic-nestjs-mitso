## Цель

Миграция существующего REST API с **Express** на **NestJS** с сохранением прежнего поведения: **PostgreSQL**, **Prisma ORM**, аутентификация по **JWT**, запуск в **Docker Compose** (приложение + PostgreSQL + pgAdmin), возможность выбора HTTP-адаптера **Express** или **Fastify** через переменную **`USE_FASTIFY`**, сравнение производительности двух режимов.

Репозиторий: https://github.com/mvoitovich16/basic-nestjs-mitso  
Ветка задания: `task8/nestjs` → Pull Request в `main`.

---

## Что выполнено

### 1. Инфраструктура NestJS

- Точка входа: `src/main.ts` — bootstrap приложения и выбор адаптера по `USE_FASTIFY`.
- Корневой модуль: `src/app.module.ts` — сборка доменных модулей, глобальный guard/filter/interceptor/logger.
- Модули по предметным областям: `users`, `posts`, `comments`, `auth`, `admins`, общий `prisma`.
- Контроллеры описывают HTTP-слой, сервисы — бизнес-логику и работу через Prisma.
- Зависимости подключаются через **Nest DI** (constructor injection сервисов в контроллерах, guard, filter).

### 2. Аутентификация и авторизация

- `POST /login` — вход по логину/паролю администратора, выдача JWT с полезной нагрузкой `id`, `login`.
- Глобальный **`JwtAuthGuard`** (`src/common/guards/jwt-auth.guard.ts`): проверка заголовка `Authorization: Bearer <token>`, проверка подписи JWT, затем загрузка администратора из БД по `id`/`login`; ответ **401** при отсутствии/невалидном токене, **403** если админ не найден.
- Декоратор **`@Public()`** для исключения из guard маршрутов `/` и `POST /login`.
- Автоматическое создание учётной записи администратора **`admin`** / **`admin`** при старте, если её ещё нет (`src/admins/admins.service.ts`).
- Хеширование паролей пользователей через **bcrypt** при создании/обновлении (`src/users/users.service.ts` и утилиты `src/common/auth.utils.ts`).

### 3. Обработка ошибок и логирование

- Глобальный **`HttpExceptionFilter`** (`src/common/filters/http-exception.filter.ts`) — единое поведение при исключениях; для необработанных ошибок дополнительно пишется стек/traces в Winston.
- Интерсептор запросов — фиксируется метод, URL, время ответа, query/body с **маскировкой** полей `password`, `token` (`src/common/interceptors/request-logging.interceptor.ts`, `src/common/logger.service.ts`).
- Файловые логи: `logs/app.log`, `logs/error.log` (папка `logs` может создаваться при работе приложения).

### 4. База данных

- Схема Prisma: `prisma/schema.prisma`; миграции в `prisma/migrations/` (начальная схема + сущность `Admin`).
- `PrismaService` подключение/отключение в жизненном цикле Nest (`src/prisma/prisma.service.ts`, глобальный `PrismaModule`).
- Инструкции по миграциям см. **`README.md`** (раздел про Prisma/`db:migrate`).

### 5. Docker

- **`docker-compose.yml`**: сервисы `app`, `postgres`, `pgAdmin`; именованная сеть; volumes для данных PostgreSQL и pgAdmin; проброс портов; healthcheck Postgres; переменная `USE_FASTIFY` передаётся в контейнер приложения.
- **`Dockerfile`**: сборка приложения под Node 18 Alpine, зависимости для сборки нативных модулей (bcrypt при необходимости), запуск через миграции и dev/build согласно текущей конфигурации проекта.

### 6. Express vs Fastify и нагрузочное сравнение

- В `README.md` таблица/цифры сравнения **Nest + Express adapter** vs **Nest + Fastify adapter** для защищённого `GET /users` (прогон `autocannon`, см. описание в README).
- Один код приложения без дублирования контроллеров — переключается только адаптерами в `main.ts`.

### 7. Документация

- **`README.md`** — запуск локально и в Docker, переменные окружения, миграции, JWT, порты, benchmark.
- **`DEFENSE_GUIDE.md`** — сценарий демонстрации для защиты.
- **`PR_DESCRIPTION.md`** (этот файл) — текст для Pull Request.

---

## Основные маршруты (совместимость с предыдущей версией Express)

Публично:

| Метод | Путь        | Описание              |
|-------|-------------|-----------------------|
| GET   | `/`         | Проверка работы сервиса |
| POST  | `/login`    | Получение JWT         |

Под Bearer JWT:

- **`/users`**, **`/posts`**, **`/comments`** и вложенные маршруты (посты/комментарии пользователя, пользователь поста и т.д.) — см. роутеры в соответствующих контроллерах Nest.

---

## Как проверить ревьюеру (кратко)

1. `npm install`
2. Поднять PostgreSQL или `docker compose up` (полный стек см. README).
3. `npm run db:migrate` (локально) или дождаться миграций в контейнере `app`.
4. `npm run lint`, `npm run build`
5. Проверить `/`, затем `/login`, затем защищённые маршруты с заголовком `Authorization`.

Подробнее — чеклист ниже и **`README.md`**.

---

## Test plan

- [ ] `npm install`
- [ ] `npm run db:migrate`
- [ ] `npm run lint`
- [ ] `npm run build`
- [ ] Запуск без Docker: локально приложение отвечает на `GET /`
- [ ] `POST /login` с `admin`/`admin` возвращает `token`
- [ ] Защищённый `GET /users` без токена — **401**
- [ ] Защищённый запрос с валидным JWT — **200**
- [ ] Корректно подписанный JWT без соответствующего админа в БД — **403**
- [ ] CRUD пользователей/постов/комментариев по сценарию из README/DEFENSE_GUIDE
- [ ] Пароль пользователя в БД хранится как bcrypt hash
- [ ] `docker compose up --build`: поднимаются `app`, `postgres`, pgAdmin на ожидаемых портах
- [ ] Сравнение Express vs Fastify по инструкции в README

---

## Связанные коммиты

- Первоначальный перенос кода NestJS и Docker: `feat: NestJS REST API (Prisma, JWT, guards, Express/Fastify, Docker)`
- Уточнение README про ветку `task8/nestjs` и отдельный репозиторий: `docs: note task8/nestjs branch in README`
- Обновление текста Pull Request: текущий PR
