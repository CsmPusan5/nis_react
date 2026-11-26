# Схема хранения данных

```mermaid
flowchart TB
  API[API]
  DB[(data/db.json\nпостоянные задачи)]
  STORE[Redux Store]
  USERS[usersSlice\nitems / status / error]
  UI[uiSlice\nfavoriteUserIds]
  RTK[RTK Query reducer\ngetTasks / getTask cache]
  LS1[(localStorage\nfavorites:v1)]
  LS2[(localStorage\ntasks-api-cache:v1)]
  REACT[React components]

  API <--> |GET /users, GET/POST/PATCH/DELETE /tasks| DB
  API -->|fetch middleware| USERS
  API -->|fetchBaseQuery| RTK
  USERS --> STORE
  UI --> STORE
  RTK --> STORE
  UI <--> LS1
  RTK <--> LS2
  STORE -->|selectors / query hooks| REACT
  REACT -->|dispatch / mutation hooks| STORE
```

## Способ хранения данных

| Данные | Рабочее хранилище | Переживает F5 | Постоянный источник |
|---|---|---:|---|
| Команда | `state.users` | Повторно загружается с API | API |
| Избранное | `state.ui.favoriteUserIds` | Да, из localStorage | Локальное хранилище браузера |
| Списки/детали задач | `state.tasksApi` (RTK Query) | Да, снимок cache до 5 минут | API `data/db.json` |
| Значения формы до сохранения | локальный React state | Нет | Нет, это черновик формы |
