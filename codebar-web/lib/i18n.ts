import type { Locale } from '@codebar/skill/core/types';

const en = {
  nav: { sandbox: 'Sandbox', docs: 'Docs', workspace: 'Workspace', language: 'Language', skip: 'Skip to content' },
  meta: { title: 'CodeBar — candidates tested against your own code', description: 'Your repository sets the criteria. Candidates’ public code and live sites get measured against it.' },
  hero: { title: 'Tested against your own code', lede: 'Your repository sets the criteria. A candidate’s public code and live site get measured against them.' },
  form: {
    github: 'GitHub profile or repository', live: 'Live site (optional)', preset: 'Bar', submit: 'Audit', pending: 'Measuring… up to a minute',
    presets: { 'strict-fullstack': 'Strict TypeScript fullstack', 'performance-frontend': 'High-performance frontend', 'indie-builder': 'Indie product builder' },
    consent: 'Public data only. Audit people you have a reason to evaluate, and tell them.',
  },
  errors: {
    invalid_url: 'That is not a github.com profile or repository address. Example: https://github.com/owner/repo',
    not_found: 'GitHub has no public profile or repository at that address. Check the spelling.',
    rate_limited: 'GitHub’s request limit is used up. Try again in an hour, or set GITHUB_TOKEN on the server.',
    unavailable: 'The audit could not reach GitHub. Try again in a minute.',
    invalid_baseline: 'This file is not a valid baseline.json. Generate it with “codebar baseline”.',
    invalid_request: 'The request is incomplete. Check the fields and try again.',
    too_many: 'Too many audits from this address. Wait a few minutes.',
  },
  sample: {
    caption: 'Sample comparison with invented candidates', criterion: 'Criterion', candidate: 'Candidate', top: 'Top score',
    rows: ['TypeScript strictness', 'Tests', 'CI pipeline', 'Live performance'], noCode: 'No public code', verdict: 'Verdict', ask: 'Ask for a sample', rating: (value: number) => `${value} of 5`,
  },
  steps: {
    title: 'How the test works',
    items: [
      ['Take the criteria from your repository', 'The skill reads configs, rule files and source inside your machine and writes baseline.json: stack, strictness and thresholds, without your code.'],
      ['Give it resumes or profile links', 'It picks original repositories, skips forks and tutorial starters, and opens the deployed site. Candidate code is never installed or run.'],
      ['Read the evidence, then interview', 'Each criterion shows the measured value and the bar. You get interview questions about the candidate’s own files.'],
    ],
  },
  roles: {
    title: 'Two readers, one report',
    lead: { title: 'For tech leads', body: 'Install the skill in your repository. Your agent adds a semantic review and cites file and line for every judgment; invented citations are rejected.', action: 'Read the setup guide' },
    recruiter: { title: 'For recruiters', body: 'Upload the baseline your tech lead made, paste profile links and compare candidates in plain words. Send any report as a link.', action: 'Open the workspace' },
  },
  limits: {
    title: 'What this test cannot tell you',
    items: [
      'Who wrote the code. Repositories can be copied or generated; ask about them in the interview.',
      'Anything about private work. Many strong engineers have no public code, and that is never a low score.',
      'Whether to hire. A person decides; the report is one input.',
    ],
  },
  privacy: {
    title: 'What leaves your machine',
    head: ['Data', 'Where it goes'],
    rows: [
      ['Your source code', 'Never to CodeBar. With an AI agent it goes to the model provider you already use.'],
      ['baseline.json', 'Only where you upload it. Read it first.'],
      ['Web sandbox audits', 'The server reads public GitHub data and asks Google PageSpeed about the live URL. The report is stored under an unlisted link.'],
    ],
  },
  install: { title: 'Run it on your repository', note: 'Proof of concept: the package is not published yet, so run it from a checkout.' },
  footer: 'CodeBar is a working name. Decision support, not automated hiring.',
  report: {
    criterion: 'Criterion', measured: 'Measured', bar: 'Bar', result: 'Result', pass: 'Meets', fail: 'Misses', unknown: 'No data', yes: 'yes', no: 'none',
    score: 'Score', delta: 'points against the passing mark', static: 'Automated static review. No one has read the code yet.', reviewed: 'Includes an agent’s review with citations.',
    repositories: 'Repositories examined', lines: 'lines', pushed: (days: number) => `last push ${days} days ago`, tutorial: 'looks like a tutorial',
    live: 'Live site', liveMissing: 'Not measured', questions: 'Questions for the interview', flags: 'Red flags', share: 'This unlisted link can be shared.',
    screenshot: 'Mobile screenshot of the audited site', synthetic: 'Decision support only. A person makes the hiring decision.',
  },
  workspace: {
    title: 'Team workspace', lede: 'Compare up to five candidates against one bar.', baseline: 'Your baseline.json', orPreset: 'No file? Use a preset.',
    urls: 'GitHub links, one per line', submit: 'Compare', progress: (done: number, total: number) => `Audited ${done} of ${total}`,
    empty: 'No candidates yet. Add links above.', candidate: 'Candidate', verdict: 'Verdict', delta: 'Bar delta', repo: 'Best repository', live: 'Live perf / SEO', flags: 'Red flags',
    filters: { tutorials: 'Hide tutorial-only', live: 'Live site measured', meets: 'Meets the bar only' }, open: 'Open report',
    hidden: (count: number) => `${count} hidden by filters`,
  },
  docs: {
    title: 'Agent skill and CLI', requirements: 'Requires Node 22.18 or newer, git, and Google Chrome for live audits.',
    agents: 'Use with your agent', claude: 'Copy codebar-skill into .claude/skills/codebar, run npm install there, then type /codebar.',
    other: 'Cursor, OpenCode, Gemini CLI: point the agent at codebar-skill/SKILL.md and ask it to screen a candidate.',
    commands: 'Commands', schema: 'What baseline.json holds', schemaBody: 'Package names from a public allowlist, measured numbers, thresholds and generic rules. Free text is scanned for secrets, URLs and emails before sharing.',
  },
};

export type Dictionary = typeof en;

const ru: Dictionary = {
  nav: { sandbox: 'Песочница', docs: 'Документация', workspace: 'Кабинет', language: 'Язык', skip: 'К содержимому' },
  meta: { title: 'CodeBar — кандидаты, проверенные по вашему коду', description: 'Критерии задаёт ваш репозиторий. Публичный код и живые сайты кандидатов измеряются по ним.' },
  hero: { title: 'Проверено по вашему коду', lede: 'Критерии задаёт ваш репозиторий. Публичный код и живой сайт кандидата измеряются по ним.' },
  form: {
    github: 'Профиль или репозиторий GitHub', live: 'Живой сайт (необязательно)', preset: 'Планка', submit: 'Проверить', pending: 'Измеряем… до минуты',
    presets: { 'strict-fullstack': 'Строгий TypeScript fullstack', 'performance-frontend': 'Быстрый фронтенд', 'indie-builder': 'Инди-разработчик продуктов' },
    consent: 'Только публичные данные. Проверяйте тех, кого у вас есть причина оценивать, и сообщайте им об этом.',
  },
  errors: {
    invalid_url: 'Это не адрес профиля или репозитория на github.com. Пример: https://github.com/owner/repo',
    not_found: 'По этому адресу на GitHub нет публичного профиля или репозитория. Проверьте написание.',
    rate_limited: 'Лимит запросов GitHub исчерпан. Повторите через час или задайте GITHUB_TOKEN на сервере.',
    unavailable: 'Не удалось связаться с GitHub. Повторите через минуту.',
    invalid_baseline: 'Это не корректный baseline.json. Создайте его командой «codebar baseline».',
    invalid_request: 'Запрос неполный. Проверьте поля и повторите.',
    too_many: 'Слишком много проверок с этого адреса. Подождите несколько минут.',
  },
  sample: {
    caption: 'Пример сравнения с выдуманными кандидатами', criterion: 'Критерий', candidate: 'Кандидат', top: 'Лучший балл',
    rows: ['Строгость TypeScript', 'Тесты', 'CI-пайплайн', 'Скорость сайта'], noCode: 'Нет публичного кода', verdict: 'Вердикт', ask: 'Попросить пример', rating: (value: number) => `${value} из 5`,
  },
  steps: {
    title: 'Как проходит проверка',
    items: [
      ['Берём критерии из вашего репозитория', 'Скилл читает конфиги, файлы правил и код на вашей машине и пишет baseline.json: стек, строгость и пороги, без вашего кода.'],
      ['Добавьте резюме или ссылки на профили', 'Он выбирает оригинальные репозитории, пропускает форки и учебные заготовки и открывает задеплоенный сайт. Код кандидата не устанавливается и не запускается.'],
      ['Прочитайте доказательства, затем собеседуйте', 'По каждому критерию видно измеренное значение и планку. Вопросы для интервью построены на файлах самого кандидата.'],
    ],
  },
  roles: {
    title: 'Два читателя, один отчёт',
    lead: { title: 'Техлидам', body: 'Установите скилл в репозиторий. Агент добавит смысловое ревью с файлом и строкой для каждого вывода; выдуманные ссылки отклоняются.', action: 'Инструкция по установке' },
    recruiter: { title: 'Рекрутерам', body: 'Загрузите baseline от техлида, вставьте ссылки на профили и сравните кандидатов простыми словами. Любой отчёт можно отправить ссылкой.', action: 'Открыть кабинет' },
  },
  limits: {
    title: 'Чего эта проверка не скажет',
    items: [
      'Кто написал код. Репозиторий можно скопировать или сгенерировать: спросите о нём на интервью.',
      'Ничего о закрытой работе. У многих сильных инженеров нет публичного кода, и это никогда не низкий балл.',
      'Нанимать ли. Решает человек; отчёт — лишь один из источников.',
    ],
  },
  privacy: {
    title: 'Что покидает вашу машину',
    head: ['Данные', 'Куда попадают'],
    rows: [
      ['Ваш исходный код', 'Никогда в CodeBar. При работе с ИИ-агентом — провайдеру модели, которым вы уже пользуетесь.'],
      ['baseline.json', 'Только туда, куда вы его загрузите. Сначала прочитайте.'],
      ['Проверки в веб-песочнице', 'Сервер читает публичные данные GitHub и спрашивает Google PageSpeed о живом URL. Отчёт хранится по непубличной ссылке.'],
    ],
  },
  install: { title: 'Запустите на своём репозитории', note: 'Это прототип: пакет ещё не опубликован, запускайте из копии репозитория.' },
  footer: 'CodeBar — рабочее название. Помощь в решении, а не автоматический найм.',
  report: {
    criterion: 'Критерий', measured: 'Измерено', bar: 'Планка', result: 'Итог', pass: 'Соответствует', fail: 'Не дотягивает', unknown: 'Нет данных', yes: 'есть', no: 'нет',
    score: 'Балл', delta: 'пунктов относительно проходного', static: 'Автоматическая статическая проверка. Код ещё никто не читал.', reviewed: 'Включает ревью агента со ссылками на код.',
    repositories: 'Проверенные репозитории', lines: 'строк', pushed: (days: number) => `последний пуш ${days} дн. назад`, tutorial: 'похоже на учебный',
    live: 'Живой сайт', liveMissing: 'Не измерен', questions: 'Вопросы для интервью', flags: 'Тревожные сигналы', share: 'Этой непубличной ссылкой можно поделиться.',
    screenshot: 'Мобильный снимок проверенного сайта', synthetic: 'Только помощь в решении. О найме решает человек.',
  },
  workspace: {
    title: 'Кабинет команды', lede: 'Сравните до пяти кандидатов по одной планке.', baseline: 'Ваш baseline.json', orPreset: 'Нет файла? Выберите пресет.',
    urls: 'Ссылки GitHub, по одной в строке', submit: 'Сравнить', progress: (done: number, total: number) => `Проверено ${done} из ${total}`,
    empty: 'Кандидатов пока нет. Добавьте ссылки выше.', candidate: 'Кандидат', verdict: 'Вердикт', delta: 'К планке', repo: 'Лучший репозиторий', live: 'Скорость / SEO', flags: 'Сигналы',
    filters: { tutorials: 'Скрыть только учебные', live: 'Сайт измерен', meets: 'Только прошедшие планку' }, open: 'Открыть отчёт',
    hidden: (count: number) => `Скрыто фильтрами: ${count}`,
  },
  docs: {
    title: 'Скилл для агента и CLI', requirements: 'Нужны Node 22.18 или новее, git и Google Chrome для проверки живых сайтов.',
    agents: 'Работа с агентом', claude: 'Скопируйте codebar-skill в .claude/skills/codebar, выполните там npm install и наберите /codebar.',
    other: 'Cursor, OpenCode, Gemini CLI: укажите агенту codebar-skill/SKILL.md и попросите проверить кандидата.',
    commands: 'Команды', schema: 'Что лежит в baseline.json', schemaBody: 'Имена пакетов из публичного списка, измеренные числа, пороги и общие правила. Перед передачей свободный текст проверяется на секреты, URL и почту.',
  },
};

const uk: Dictionary = {
  nav: { sandbox: 'Пісочниця', docs: 'Документація', workspace: 'Кабінет', language: 'Мова', skip: 'До вмісту' },
  meta: { title: 'CodeBar — кандидати, перевірені за вашим кодом', description: 'Критерії задає ваш репозиторій. Публічний код і живі сайти кандидатів вимірюються за ними.' },
  hero: { title: 'Перевірено за вашим кодом', lede: 'Критерії задає ваш репозиторій. Публічний код і живий сайт кандидата вимірюються за ними.' },
  form: {
    github: 'Профіль або репозиторій GitHub', live: 'Живий сайт (необов’язково)', preset: 'Планка', submit: 'Перевірити', pending: 'Вимірюємо… до хвилини',
    presets: { 'strict-fullstack': 'Суворий TypeScript fullstack', 'performance-frontend': 'Швидкий фронтенд', 'indie-builder': 'Інді-розробник продуктів' },
    consent: 'Лише публічні дані. Перевіряйте тих, кого маєте причину оцінювати, і повідомляйте їх про це.',
  },
  errors: {
    invalid_url: 'Це не адреса профілю чи репозиторію на github.com. Приклад: https://github.com/owner/repo',
    not_found: 'За цією адресою на GitHub немає публічного профілю чи репозиторію. Перевірте написання.',
    rate_limited: 'Ліміт запитів GitHub вичерпано. Повторіть за годину або задайте GITHUB_TOKEN на сервері.',
    unavailable: 'Не вдалося зв’язатися з GitHub. Повторіть за хвилину.',
    invalid_baseline: 'Це не коректний baseline.json. Створіть його командою «codebar baseline».',
    invalid_request: 'Запит неповний. Перевірте поля й повторіть.',
    too_many: 'Забагато перевірок з цієї адреси. Зачекайте кілька хвилин.',
  },
  sample: {
    caption: 'Приклад порівняння з вигаданими кандидатами', criterion: 'Критерій', candidate: 'Кандидат', top: 'Найкращий бал',
    rows: ['Суворість TypeScript', 'Тести', 'CI-пайплайн', 'Швидкість сайту'], noCode: 'Немає публічного коду', verdict: 'Вердикт', ask: 'Попросити приклад', rating: (value: number) => `${value} з 5`,
  },
  steps: {
    title: 'Як проходить перевірка',
    items: [
      ['Беремо критерії з вашого репозиторію', 'Скіл читає конфіги, файли правил і код на вашій машині та пише baseline.json: стек, суворість і пороги, без вашого коду.'],
      ['Додайте резюме або посилання на профілі', 'Він обирає оригінальні репозиторії, пропускає форки й навчальні заготовки та відкриває задеплоєний сайт. Код кандидата не встановлюється й не запускається.'],
      ['Прочитайте докази, потім співбесідуйте', 'За кожним критерієм видно виміряне значення й планку. Питання для інтерв’ю побудовані на файлах самого кандидата.'],
    ],
  },
  roles: {
    title: 'Два читачі, один звіт',
    lead: { title: 'Техлідам', body: 'Встановіть скіл у репозиторій. Агент додасть смислове рев’ю з файлом і рядком для кожного висновку; вигадані посилання відхиляються.', action: 'Інструкція зі встановлення' },
    recruiter: { title: 'Рекрутерам', body: 'Завантажте baseline від техліда, вставте посилання на профілі та порівняйте кандидатів простими словами. Будь-який звіт можна надіслати посиланням.', action: 'Відкрити кабінет' },
  },
  limits: {
    title: 'Чого ця перевірка не скаже',
    items: [
      'Хто написав код. Репозиторій можна скопіювати чи згенерувати: запитайте про нього на інтерв’ю.',
      'Нічого про закриту роботу. У багатьох сильних інженерів немає публічного коду, і це ніколи не низький бал.',
      'Чи наймати. Вирішує людина; звіт — лише одне з джерел.',
    ],
  },
  privacy: {
    title: 'Що залишає вашу машину',
    head: ['Дані', 'Куди потрапляють'],
    rows: [
      ['Ваш вихідний код', 'Ніколи в CodeBar. Під час роботи з ШІ-агентом — провайдеру моделі, яким ви вже користуєтеся.'],
      ['baseline.json', 'Лише туди, куди ви його завантажите. Спершу прочитайте.'],
      ['Перевірки у веб-пісочниці', 'Сервер читає публічні дані GitHub і запитує Google PageSpeed про живий URL. Звіт зберігається за непублічним посиланням.'],
    ],
  },
  install: { title: 'Запустіть на своєму репозиторії', note: 'Це прототип: пакет ще не опублікований, запускайте з копії репозиторію.' },
  footer: 'CodeBar — робоча назва. Допомога в рішенні, а не автоматичний найм.',
  report: {
    criterion: 'Критерій', measured: 'Виміряно', bar: 'Планка', result: 'Підсумок', pass: 'Відповідає', fail: 'Не дотягує', unknown: 'Немає даних', yes: 'є', no: 'немає',
    score: 'Бал', delta: 'пунктів відносно прохідного', static: 'Автоматична статична перевірка. Код ще ніхто не читав.', reviewed: 'Містить рев’ю агента з посиланнями на код.',
    repositories: 'Перевірені репозиторії', lines: 'рядків', pushed: (days: number) => `останній пуш ${days} дн. тому`, tutorial: 'схоже на навчальний',
    live: 'Живий сайт', liveMissing: 'Не виміряно', questions: 'Питання для інтерв’ю', flags: 'Тривожні сигнали', share: 'Цим непублічним посиланням можна поділитися.',
    screenshot: 'Мобільний знімок перевіреного сайту', synthetic: 'Лише допомога в рішенні. Про найм вирішує людина.',
  },
  workspace: {
    title: 'Кабінет команди', lede: 'Порівняйте до п’яти кандидатів за однією планкою.', baseline: 'Ваш baseline.json', orPreset: 'Немає файлу? Оберіть пресет.',
    urls: 'Посилання GitHub, по одному в рядку', submit: 'Порівняти', progress: (done: number, total: number) => `Перевірено ${done} з ${total}`,
    empty: 'Кандидатів ще немає. Додайте посилання вище.', candidate: 'Кандидат', verdict: 'Вердикт', delta: 'До планки', repo: 'Найкращий репозиторій', live: 'Швидкість / SEO', flags: 'Сигнали',
    filters: { tutorials: 'Сховати лише навчальні', live: 'Сайт виміряно', meets: 'Лише ті, що пройшли планку' }, open: 'Відкрити звіт',
    hidden: (count: number) => `Сховано фільтрами: ${count}`,
  },
  docs: {
    title: 'Скіл для агента і CLI', requirements: 'Потрібні Node 22.18 або новіший, git і Google Chrome для перевірки живих сайтів.',
    agents: 'Робота з агентом', claude: 'Скопіюйте codebar-skill у .claude/skills/codebar, виконайте там npm install і наберіть /codebar.',
    other: 'Cursor, OpenCode, Gemini CLI: вкажіть агенту codebar-skill/SKILL.md і попросіть перевірити кандидата.',
    commands: 'Команди', schema: 'Що лежить у baseline.json', schemaBody: 'Назви пакетів з публічного списку, виміряні числа, пороги й загальні правила. Перед передачею вільний текст перевіряється на секрети, URL і пошту.',
  },
};

export const DICTIONARIES: Record<Locale, Dictionary> = { en, ru, uk };
export const INSTALL_COMMAND = 'npm install && npm run codebar -w codebar-skill -- baseline --repo <path-to-your-repo>';
