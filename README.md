# CodeBar (POC)

Проверка кандидатов по планке, взятой из репозитория вашей команды. Анализ спеки: [docs/analysis.md](docs/analysis.md).

## Состав

| Папка | Что это |
|---|---|
| `codebar-skill/` | Скилл (`SKILL.md`), CLI, схемы и общее ядро оценки (`core/`) |
| `codebar-web/` | Next.js 15: лендинг, песочница, отчёт, кабинет, документация (en, ru, uk) |

## Запуск

Нужны Node 22.18+, git, Google Chrome.

```bash
npm install
npm test && npm run typecheck

# скилл
npm run codebar -w codebar-skill -- baseline --repo /path/to/company-repo
npm run codebar -w codebar-skill -- audit /path/to/resume.pdf --repo /path/to/company-repo --lang ru

# сайт
cp codebar-web/.env.example codebar-web/.env.local   # токены необязательны
npm run build -w codebar-web && npm start -w codebar-web
```

Установка в Claude Code: скопируйте `codebar-skill/` в `.claude/skills/codebar`, выполните там `npm install`.

## Отличия от спеки

- Нет shadcn/ui, базы, авторизации и фоновой очереди.
- Кабинет принимает ссылки GitHub, но не PDF (PDF разбирает только CLI).
- Нет инструкции для GitHub Actions и публикации в npm.
- Сайт читает выборку до 80 файлов через GitHub API, CLI — весь клон, поэтому числа могут расходиться.
- Лимит запросов песочницы хранится в памяти и доверяет `x-forwarded-for`: для продакшена не годится.
- Браузерный аудит в CLI блокирует приватные адреса, но Lighthouse открывает уже проверенный URL без этой
  блокировки, и DNS rebinding не закрыт.
- Семантическое ревью агентом (`assess`) проверено только тестом отклонения выдуманных ссылок, не живым агентом.
