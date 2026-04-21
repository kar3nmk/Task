# React Dashboard (Test Task)

Интерактивный dashboard на `React + TypeScript + Vite` с таблицей пользователей, сортировкой, пагинацией, поиском и обработкой загрузки/ошибок.

## Функциональность

- Таблица с сортировкой по всем колонкам (`ID`, `Name`, `Email`, `Company`, `Role`, `Signup date`)
- Пагинация и выбор количества строк на странице
- Поиск по `name`, `email`, `company`, `role`
- Обработка `loading`, `error`, `empty` состояний
- Респонсив: desktop-таблица + mobile-карточки на основе той же разметки
- Базовая accessibility:
  - семантические `header/main/section/nav/table`
  - `aria-sort`, `aria-live`, `aria-busy`, `role="alert"`
  - клавиатурная навигация по интерактивным элементам и видимые focus-styles
- Плюсы:
  - Темная тема (ручной переключатель)
  - Оптимизация рендеринга: `memo` для строки таблицы и `useMemo` для вычисляемых подписей
  - Unit-тесты API-слоя (`vitest`)

## Стек

- React 19 (совместимо с требованием React 18+)
- TypeScript
- Vite
- CSS (кастомный, без UI-библиотек)
- Vitest

## Запуск

```bash
npm install
npm run dev
```

Приложение будет доступно по адресу: [http://localhost:5173](http://localhost:5173)

## Скрипты

- `npm run dev` — запуск dev-сервера
- `npm run build` — production build
- `npm run lint` — линтер
- `npm run test` — unit-тесты
- `npm run preview` — превью production-сборки

## Демо-данные

Данные генерируются локально при старте приложения (`src/data/mockUsers.ts`) и загружаются через mock API (`src/api/dashboardApi.ts`) с имитацией сетевой задержки.

## Как обеспечена корректная работа при быстрой смене фильтров

Критичное требование реализовано в `src/hooks/useDashboardData.ts`:

1. На каждое изменение фильтров запрос не отправляется мгновенно, а проходит через `debounce` (300ms).
2. Перед новым запросом создается новый `AbortController`.
3. В cleanup-части `useEffect`:
   - очищается debounce-таймер;
   - отменяется предыдущий in-flight запрос через `controller.abort()`.
4. Ответы от отмененных запросов игнорируются (проверка `signal.aborted` + обработка `AbortError`), поэтому "устаревшие" данные не могут перезаписать актуальное состояние.

Итог: при быстром вводе в поиск или частом изменении сортировки/пагинации UI всегда показывает только результат последнего актуального запроса.

## Тестирование

`src/api/dashboardApi.test.ts` покрывает:

- выдачу пагинированного результата
- совместную работу поиска и сортировки
- отмену запроса через `AbortController`

## Скриншоты

![Desktop](docs/screenshots/dashboard-desktop.png)
![Mobile](docs/screenshots/dashboard-mobile.png)
