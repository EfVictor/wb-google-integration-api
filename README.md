# wb-google-integration-api

Сервис регулярно получает тарифы Wildberries (тарифы для коробов), сохраняет историю в PostgreSQL по дням и обновляет актуальные данные в одной или нескольких Google-таблицах (лист `stocks_coefs`).

---

## 📌 Принцип работы

`Wildberries API (/tariffs/box) → PostgreSQL → Google Apps Script Web App → Google Sheets`

- Каждый час сервис запрашивает тарифы WB и делает **upsert** в БД за текущий день  
- Каждые 30 минут выгружает актуальные данные за текущий день в **N** Google-таблиц  
- В Google Sheets данные сортируются по возрастанию коэффициента  

## ⚙ Требования

- Docker + Docker Compose  
- Действующий токен Wildberries API 
- Google Apps Script Web App
- Google таблица с доступом к редактированию

## 🧠 Архитектурные решения

- Переменные окружения валидируются при старте приложения (fail fast).
- Бизнес-логика вынесена в сервисный слой.
- Доступ к БД инкапсулирован через knex.
- Интеграция с Google реализована через Apps Script для обхода ограничений Service Account.


## ⚙ Структура проекта
```bash
.
├── migrations/
│   └── 001_create_tariffs.js
├── google-app-script/
│   └── Code.gs
├── src/
│   ├── config/
│   │   └── env.ts
│   ├── db/
│   │   └── knex.ts
│   ├── jobs/
│   │   ├── wb.job.ts
│   │   └── google.job.ts
│   ├── services/
│   │   ├── wb.service.ts
│   │   ├── wb-tariffs.service.ts
│   │   ├── google.service.ts
│   │   └── google-script.service.ts
│   ├── types/
│   │   └── wb.ts
│   └── index.ts
├── Dockerfile
├── docker-compose.yml
├── package.json
├── tsconfig.json
└── .env.example
```

## 🛠 Используемые технологии

- Node.js + TypeScript
- Docker / Docker Compose
- axios
- dotenv
- knex + PostgreSQL
- node-cron

## 🚀 Быстрый старт

### 1. Скопировать и заполнить переменные окружения

```bash
cp .env.example .env
```
.env:
```bash
WB_CRON=0 * * * *         # Каждый час получение данных с WB
SHEETS_CRON=*/30 * * * *  # Каждые 30 минут обновление GOOGLE таблицы

WB_URL=https://common-api.wildberries.ru/api/v1/tariffs/box
WB_API_KEY=

GOOGLE_APPS_SCRIPT_URL=
GOOGLE_SHEETS_IDS=        
GOOGLE_APPS_SCRIPT_SECRET=

POSTGRES_HOST=postgres
POSTGRES_PORT=5432
POSTGRES_DB=postgres
POSTGRES_USER=postgres
POSTGRES_PASSWORD=postgres
```

### 2. 📈 Интеграция с Google Sheets (через Apps Script)
Используется Google Apps Script Web App без Google Cloud Service Account.

**Почему так:**

В некоторых аккаунтах Google включены политики, блокирующие создание ключей сервисных аккаунтов.
Apps Script позволяет обновлять таблицы без Google Cloud Billing.

Настройка:

1. Открыть `https://script.google.com`  
1. Создать новый проект  
1. Вставить код из файла: `google-app-script/Code.gs`  
1. Deploy → New deployment → Web app  
   - Execute as: Me  
   - Who has access: Anyone  
1. Скопировать URL вида `.../exec` → вставить в `.env` как `GOOGLE_APPS_SCRIPT_URL`
1. Указать секрет в `.env (GOOGLE_APPS_SCRIPT_SECRET)` и в `CONFIG.SECRET (Code.gs)`
1. Получить ID Google-таблицы и заполнить в `.env` и в `GOOGLE_SHEETS_IDS`

📌 Как получить ID Google-таблицы

- Открой нужную Google-таблицу в браузере.
- Посмотри на адресную строку: `https://docs.google.com/spreadsheets/d/1KOzz_aajkbfkaebgfbejwfg/edit#gid=0`

ID таблицы — это часть между `/d/` и `/edit`.
В примере выше ID: `1KOzz_aajkbfkaebgfbejwfg`

### 3. ▶ Запуск сервиса
Команда для запуска: `docker compose up --build`

При запуске:
 - выполняются миграции БД
 - выполняются задачи на старте
 - запускаются cron-задачи

## ✅ Проверка работы

Подключение к БД:

```bash
docker exec -it postgres psql -U postgres -d postgres
```
Проверка данных:

```sql
select count(*) from wb_tariffs;
select * from wb_tariffs order by updated_at desc limit 5;
```

<u>Проверка Google Sheets:</u>  
- открыть таблицу  
- перейти на лист stocks_coefs  
- данные должны обновляться автоматически

## 🧹 Полезные команды

Перезапуск:
```bash
docker compose up --build
```

Остановка:
```bash
docker compose down
```

Полный сброс БД:
```bash
docker compose down -v
docker compose up --build
```


## 📌 Возможные улучшения
- добавить явную работу с таймзоной при формировании даты тарифа (например через Intl.DateTimeFormat или специализированную библиотеку), чтобы избежать возможных расхождений между UTC и локальным временем поставщика API
- реализовать механизм блокировки (mutex) для cron-задач, предотвращающий параллельный запуск джобов в случае долгого выполнения предыдущего цикла
- добавить retry-механику и backoff при ошибках запросов к Wildberries API и Google Sheets API
- добавить health-check endpoint для контроля состояния сервиса в Docker
- реализовать логирование через winston/pino вместо console.log