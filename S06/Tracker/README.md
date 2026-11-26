# Teamspace - командный трекер задач

SPA на React + TypeScript + Vite. Пользователи загружаются через собственный Redux middleware, задачи обслуживаются RTK Query. Фронтенд подключается к отдельному API на `http://localhost:3001`.

## Что находится в репозитории

- Исходники интерфейса в `src/`.
- Конфигурация Vite и TypeScript.


## Запуск

Требуется Node.js 22+ (подходит и для фронтенда, и для предоставленного API).

### 1. Запустить API

См. `./api/README.md`

### 2. Запустить UI

В каталоге этого фронтенд-проекта (`./front`):

```bash
npm ci
npm run dev
```

Откройте http://localhost:5173.

Для другого адреса API создайте `.env` на основе `.env.example`:

```env
VITE_API_URL=http://localhost:3001
```

## Маршруты

| URL | Экран |
|---|---|
| `/users` | Список участников |
| `/users/:userId` | Профиль участника, index route |
| `/users/:userId/tasks` | Задачи участника |
| `/users/:userId/tasks?status=todo` | Задачи с фильтром в URL |
| `/tasks/:taskId` | Просмотр, редактирование и удаление задачи |
| `/favorites` | Избранные участники |
| `*` | Страница 404 |

`UserLayout` является общим layout для профиля и его задач и отображает дочерний маршрут через `Outlet`. `TaskDetailPage` - единственная route-level lazy-страница. `AppLayout` загружает команду через `usersRequested()`, если `users.status === 'idle'`, поэтому прямой вход в профиль работает без предварительного открытия `/users`.

Схема хранения и отдельный план демонстрации: [`docs/storage-schema.md`](docs/storage-schema.md) и [`docs/defense-demo.md`](docs/defense-demo.md).

## Где хранятся данные

```text
API
└── data/db.json                    постоянное хранилище задач

Redux Store
├── users                           usersSlice: items/status/error/requestId
├── ui                              uiSlice: favoriteUserIds
└── tasksApi                        RTK Query cache: getTasks/getTask

Браузер localStorage
├── team-task-tracker:favorites:v1  избранные ID
└── team-task-tracker:tasks-api-cache:v1
                                    снимок RTK Query cache, TTL 5 минут
```

  Фронтенд не создаёт `tasksSlice` и не копирует ответы в обычный Redux slice. Списки и детали задач находятся в reducer RTK Query (`state.tasksApi`). В `localStorage` сохраняется снимок именно этого reducer для восстановления после F5. Постоянные изменения записывает API в `data/db.json`.

Избранное - UI-состояние, поэтому его ID находятся в `uiSlice` и сохраняются отдельно в `localStorage`. Список избранных пользователей вычисляется selector-ом из `users.items` + `favoriteUserIds`.

## Redux: slices, reducers и middleware

- `usersSlice` хранит `items`, `status` (`idle | loading | succeeded | failed`), `error` и `activeRequestId`.
- `usersApiMiddleware` обрабатывает `usersRequested()`: вызывает `next(action)`, проверяет статус загрузки, создаёт `requestId`, выполняет `fetch('/users')`, проверяет `response.ok` и JSON, затем dispatch-ит `usersLoaded` или `usersFailed`. Повторный запрос после ошибки запускается кнопкой «Повторить».
- `uiSlice` хранит ID избранных без дубликатов; `favoritesPersistenceMiddleware` сохраняет их в localStorage, а начальное состояние восстанавливает их при создании store.
- `tasksApi.middleware` обслуживает запросы/подписки RTK Query. `tasksCachePersistenceMiddleware` сохраняет и восстанавливает его reducer-состояние.

## RTK Query и обновление задач

Endpoints: `getTasks({ userId, status? })`, `getTask(taskId)`, `addTask`, `updateTask`, `deleteTask`.

- `getTasks` всегда отправляет обязательный `userId`; `status` добавляется только при выбранном фильтре.
- `PATCH /tasks/:id` отправляет только `title` и/или `status`. `userId` остаётся аргументом mutation только для адресной инвалидации кэша.
- Тег `TaskList:userId` связывает все кэшированные варианты списка конкретного участника (все задачи и фильтры по статусу). Тег `Task:id` связывает список с деталями задачи. Mutation одного участника не инвалидирует списки других участников.
- `updateTask` и `deleteTask` сначала оптимистически обновляют кэш списков/детали. Если сервер отвечает ошибкой, сохранённые patches откатываются через `undo()`, после чего связанные данные инвалидируются для синхронизации.
- GET-запросы автоматически повторяются до двух раз при сетевой ошибке, HTTP 429 или 5xx с короткой задержкой. Ошибки 4xx (например, пустое название или 404) не повторяются. POST/PATCH/DELETE автоматически не повторяются, чтобы не дублировать запись при потерянном ответе; для них пользователь может нажать «Повторить» вручную.
- UI различает начальную загрузку и фоновое обновление (`isLoading` / `isFetching`). Ошибка сохранения не очищает введённые значения.
- Кэш RTK Query восстанавливается при запуске до монтирования React и считается допустимым 5 минут. Сервер остаётся источником истины.

### Сравнение tasks и users

| Критерий            | Users                             | Tasks                                                              |
| ------------------- | --------------------------------- | ------------------------------------------------------------------ |
| Инструмент          | Redux Toolkit + Custom Middleware | RTK Query                                                          |
| HTTP-запросы        | Написаны вручную через fetch      | Управляются RTK Query                                              |
| Actions             | Определены вручную                | Генерируются автоматически                                         |
| Reducers            | Написаны вручную                  | Создаются RTK Query                                                |
| Состояния загрузки  | Реализованы вручную               | Предоставляются автоматически                                      |
| Кэширование         | Нет отдельного query-кэша         | Встроено в RTK Query                                               |
| Обработка ошибок    | Реализована вручную               | Базовые состояния предоставляет RTK Query, UI-обработку пишем сами |
| Обновление данных   | Через actions                     | Через теги                                                         |
| Сохранение после F5 | Не требуется для пользователей    | Дополнительно реализовано через localStorage                       |

## Структура исходников (`./front`)

```text
src/
  app/                  store и типизированные Redux hooks
  components/           общий layout и переиспользуемые UI-компоненты
  features/
    users/              usersSlice, selectors, fetch middleware
    ui/                 uiSlice и persistence избранного
    tasks/              RTK Query API, типы и persistence cache
  pages/                маршруты и страницы
  styles.css
```
