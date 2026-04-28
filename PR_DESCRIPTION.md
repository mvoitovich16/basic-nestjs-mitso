## Summary

- Создана новая папка `lab11` с миграцией сервиса из Express в NestJS при сохранении PostgreSQL, Prisma, JWT auth, Docker и существующего REST API.
- Реализованы Nest modules/controllers/services для `users`, `posts`, `comments`, а также `POST /login`, глобальный JWT guard, exception filter и автосоздание `admin/admin`.
- Добавлен переключатель `USE_FASTIFY` для запуска того же Nest-приложения на Express или Fastify adapter и задокументирован benchmark между ними.
- Обновлены `README.md` и `DEFENSE_GUIDE.md` под сценарий защиты lab11.

## Test plan

- [x] `npm install`
- [x] `npm run db:migrate`
- [x] `npm run lint`
- [x] `npm run build`
- [x] Запустить Nest локально в режиме Express adapter
- [x] Проверить `GET /` без токена
- [x] `docker compose up --build`
- [x] Проверить `401` на `GET /users` без токена
- [x] Проверить `POST /login` с `admin/admin` и получить JWT
- [x] Проверить доступ к защищенному маршруту с валидным Bearer JWT
- [x] Проверить `403` для валидного JWT на несуществующего администратора
- [x] Создать `user`, `post`, `comment` через защищенные маршруты
- [x] Убедиться, что пароль пользователя в PostgreSQL хранится как bcrypt hash
- [x] Запустить Nest в режиме Fastify adapter
- [x] Сравнить Express vs Fastify через `autocannon` на `GET /users`
- [x] Проверить доступность `http://localhost:5050`
- [x] Проверить наличие сети `lab11_app-network`
- [x] Проверить наличие volume для PostgreSQL и pgAdmin
