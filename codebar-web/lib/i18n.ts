import type { Locale } from '@codebar/skill/core/types';

const en = {
  nav: { sandbox: 'Try it', docs: 'Docs', workspace: 'Workspace', language: 'Language', theme: 'Switch light or dark theme', skip: 'Skip to content' },
  meta: { title: 'CodeBar — candidates tested against your own code', description: 'Your repository sets the criteria. Candidates’ public code and live sites get measured against it.' },
  hero: { title: 'Tested against your own code', lede: 'Your repository sets the criteria. A candidate’s public code and live site get measured against them.' },
  form: {
    github: 'GitHub links', resume: 'or a PDF resume', auto: 'One is enough: repositories and live sites are found from the profile, the repositories and the resume.', addSites: 'Add a site we would not find', sites: 'Site addresses, one per line', preset: 'Criteria', submit: 'Audit', pending: 'Measuring… up to a minute',
    presets: { 'strict-fullstack': 'Strict TypeScript fullstack', 'performance-frontend': 'High-performance frontend', 'indie-builder': 'Indie product builder' },
    consent: 'Public data only. Audit people you have a reason to evaluate, and tell them.',
  },
  errors: {
    invalid_resume: 'This is not a readable PDF of up to 5 MB.', no_links: 'No GitHub or site link was found in the resume. Add a GitHub link.', no_input: 'Enter a GitHub link or attach a resume.',
    invalid_url: 'That is not a github.com profile or repository address. Example: https://github.com/owner/repo',
    not_found: 'GitHub has no public profile or repository at that address. Check the spelling.',
    rate_limited: 'GitHub’s request limit is used up. Try again in an hour, or set GITHUB_TOKEN on the server.',
    unavailable: 'The audit could not reach GitHub. Try again in a minute.',
    invalid_baseline: 'This file is not a valid baseline.json. Generate it with “codebar baseline”.',
    invalid_request: 'The request is incomplete. Check the fields and try again.',
    too_many: 'Too many audits from this address. Wait a few minutes.',
  },
  sample: {
    caption: 'Sample comparison with invented candidates', reportCaption: 'Example report about an invented candidate', compareTitle: 'Several candidates side by side', tryTitle: 'Try it on your own data', tryLink: 'Check a real profile', criterion: 'Criterion', candidate: 'Candidate',
    rows: ['TypeScript strictness', 'Tests', 'CI pipeline', 'Live performance'], noCode: 'No public code. That is not a minus.', verdict: 'Verdict', ask: 'Ask for a sample',
  },
  steps: {
    title: 'How the test works',
    items: [
      ['Take the criteria from your repository', 'The skill reads configs, rule files and source inside your machine and writes baseline.json: stack, strictness and thresholds, without your code.'],
      ['Give it resumes or profile links', 'It picks original repositories, skips forks and tutorial starters, and opens the deployed sites. Candidate code is never installed or run.'],
      ['Read the evidence, then interview', 'Each criterion shows what was measured and what you require. You get interview questions about the candidate’s own files.'],
    ],
  },
  roles: {
    title: 'Two readers, one report',
    lead: { title: 'For tech leads', body: 'Install the skill in your repository. Your agent adds a semantic review and cites file and line for every judgment; invented citations are rejected.', action: 'Read the setup guide' },
    recruiter: { title: 'For recruiters', body: 'Upload the criteria file (baseline.json) your tech lead made, paste profile links and compare candidates in one table. Send any report as a link.', action: 'Open the workspace' },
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
      ['PDF resume', 'Read on the server for links and the name; the file is not stored. The name is shown in the report to anyone with the link.'],
      ['Your source code', 'Never to CodeBar. With an AI agent it goes to the model provider you already use.'],
      ['baseline.json', 'Only where you upload it. Read it first.'],
      ['Checks on this site', 'The server reads public GitHub data and asks Google PageSpeed about the live sites. The report is stored under an unlisted link.'],
    ],
  },
  install: { title: 'Run it on your repository', note: 'Proof of concept: the package is not published yet, so run it from a checkout.' },
  footer: 'Decision support, not automated hiring.',
  notFound: { title: 'Page not found', body: 'There is no page or report at this address. Check the link.', home: 'Go to the home page' },
  report: {
    nothingFound: 'none found', origins: { given: 'entered by you', resume: 'from the resume', profile: 'from the GitHub profile', repository: 'from the repository page', readme: 'from a README' },
    criterion: 'Criterion', measured: 'Candidate', bar: 'Required', result: 'Result', pass: 'Meets', fail: 'Gap', unknown: 'No data', yes: 'yes', no: 'no',
    score: (value: number) => `Score ${value} out of 100`, passingScore: (mark: number) => `Passing score: ${mark}.`, static: 'Automated static review. No one has read the code yet.', reviewed: 'Includes an agent’s review with citations.',
    repositories: 'Repositories examined', lines: (count: number) => `lines of code: ${count}`, pushed: (days: number) => `days since last push: ${days}`, tutorial: 'looks like a tutorial',
    live: 'Live sites', liveMissing: 'Not measured', questions: 'Questions for the interview', flags: 'Needs checking', share: 'This unlisted link can be shared.',
    screenshot: 'Mobile screenshot of the audited site', synthetic: 'Decision support only. A person makes the hiring decision.',
  },
  workspace: {
    resumes: 'PDF resumes, several at once',
    title: 'Team workspace', lede: 'Compare up to five candidates against the same criteria.', baseline: 'Your baseline.json', orPreset: 'No file? Pick a ready-made set of criteria.',
    urls: 'GitHub links, one candidate per line', submit: 'Compare', progress: (done: number, total: number) => `Audited ${done} of ${total}`,
    empty: 'No candidates yet. Add links or resumes above.', candidate: 'Candidate', verdict: 'Verdict', delta: 'Against passing score', repo: 'Repositories examined', live: 'Site speed / SEO', flags: 'Needs checking',
    filters: { tutorials: 'Hide candidates with only tutorial projects', live: 'Live site measured', meets: 'Only those who meet the criteria' }, open: 'Open report',
    hidden: (count: number) => `${count} hidden by filters`,
  },
  docs: {
    title: 'Agent skill and CLI', requirements: 'Requires Node 22.18 or newer, git, and Google Chrome for live audits.',
    agents: 'Use with your agent', claude: 'Copy codebar-skill into .claude/skills/codebar, run npm install there, then type /codebar.',
    other: 'Cursor, OpenCode, Gemini CLI: point the agent at codebar-skill/SKILL.md and ask it to screen a candidate.',
    commands: 'Commands', commandsNote: 'The package is not published yet: below, “codebar” stands for “npm run codebar -w codebar-skill --”.', schema: 'What baseline.json holds', schemaBody: 'Package names from a public allowlist, measured numbers, thresholds and generic rules. Free text is scanned for secrets, URLs and emails before sharing.',
  },
};

export type Dictionary = typeof en;

const ru: Dictionary = {
  nav: { sandbox: 'Проверить', docs: 'Документация', workspace: 'Кабинет', language: 'Язык', theme: 'Переключить светлую или тёмную тему', skip: 'К содержимому' },
  meta: { title: 'CodeBar — кандидаты, проверенные по вашему коду', description: 'Критерии задаёт ваш репозиторий. Публичный код и живые сайты кандидатов измеряются по ним.' },
  hero: { title: 'Проверено по вашему коду', lede: 'Критерии задаёт ваш репозиторий. Публичный код и живой сайт кандидата измеряются по ним.' },
  form: {
    github: 'Ссылки GitHub', resume: 'или резюме в PDF', auto: 'Достаточно одного: репозитории и сайты находятся сами — в профиле, репозиториях и резюме.', addSites: 'Добавить сайт, который мы не найдём', sites: 'Адреса сайтов, по одному в строке', preset: 'Критерии', submit: 'Проверить', pending: 'Измеряем… до минуты',
    presets: { 'strict-fullstack': 'Строгий TypeScript fullstack', 'performance-frontend': 'Быстрый фронтенд', 'indie-builder': 'Инди-разработчик продуктов' },
    consent: 'Только публичные данные. Проверяйте тех, кого у вас есть причина оценивать, и сообщайте им об этом.',
  },
  errors: {
    invalid_resume: 'Это не читаемый PDF размером до 5 МБ.', no_links: 'В резюме нет ссылок на GitHub или сайт. Добавьте ссылку на GitHub.', no_input: 'Укажите ссылку GitHub или приложите резюме.',
    invalid_url: 'Это не адрес профиля или репозитория на github.com. Пример: https://github.com/owner/repo',
    not_found: 'По этому адресу на GitHub нет публичного профиля или репозитория. Проверьте написание.',
    rate_limited: 'Лимит запросов GitHub исчерпан. Повторите через час или задайте GITHUB_TOKEN на сервере.',
    unavailable: 'Не удалось связаться с GitHub. Повторите через минуту.',
    invalid_baseline: 'Это некорректный baseline.json. Создайте его командой «codebar baseline».',
    invalid_request: 'Запрос неполный. Проверьте поля и повторите.',
    too_many: 'Слишком много проверок с этого адреса. Подождите несколько минут.',
  },
  sample: {
    caption: 'Пример сравнения с выдуманными кандидатами', reportCaption: 'Пример отчёта о выдуманном кандидате', compareTitle: 'Несколько кандидатов рядом', tryTitle: 'Проверьте на своих данных', tryLink: 'Проверить настоящий профиль', criterion: 'Критерий', candidate: 'Кандидат',
    rows: ['Строгость TypeScript', 'Тесты', 'CI-пайплайн', 'Скорость сайта'], noCode: 'Нет публичного кода. Это не минус.', verdict: 'Вердикт', ask: 'Попросить пример',
  },
  steps: {
    title: 'Как проходит проверка',
    items: [
      ['Берём критерии из вашего репозитория', 'Скилл читает конфиги, файлы правил и код на вашей машине и пишет baseline.json: стек, строгость и пороги, без вашего кода.'],
      ['Добавьте резюме или ссылки на профили', 'Скилл выбирает оригинальные репозитории, пропускает форки и учебные заготовки и открывает задеплоенные сайты. Код кандидата не устанавливается и не запускается.'],
      ['Посмотрите факты, затем проводите интервью', 'По каждому критерию видно, что найдено у кандидата и что требуется у вас. Вопросы для интервью построены на файлах самого кандидата.'],
    ],
  },
  roles: {
    title: 'Два читателя, один отчёт',
    lead: { title: 'Техлидам', body: 'Установите скилл в репозиторий. Агент добавит смысловое ревью с файлом и строкой для каждого вывода; выдуманные ссылки отклоняются.', action: 'Инструкция по установке' },
    recruiter: { title: 'Рекрутерам', body: 'Загрузите файл критериев (baseline.json) от техлида, вставьте ссылки на профили и сравните кандидатов в одной таблице. Любой отчёт можно отправить ссылкой.', action: 'Открыть кабинет' },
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
      ['Резюме в PDF', 'Читается на сервере ради ссылок и имени; файл не сохраняется. Имя видно в отчёте всем, у кого есть ссылка.'],
      ['Ваш исходный код', 'Никогда в CodeBar. При работе с ИИ-агентом — провайдеру модели, которым вы уже пользуетесь.'],
      ['baseline.json', 'Только туда, куда вы его загрузите. Сначала прочитайте.'],
      ['Проверки на этом сайте', 'Сервер читает публичные данные GitHub и спрашивает Google PageSpeed о найденных сайтах. Отчёт хранится по непубличной ссылке.'],
    ],
  },
  install: { title: 'Запустите на своём репозитории', note: 'Это прототип: пакет ещё не опубликован, запускайте из копии репозитория.' },
  footer: 'Помощь в решении, а не автоматический найм.',
  notFound: { title: 'Страница не найдена', body: 'По этому адресу нет ни страницы, ни отчёта. Проверьте ссылку.', home: 'На главную' },
  report: {
    nothingFound: 'не найдены', origins: { given: 'указан вами', resume: 'из резюме', profile: 'из профиля GitHub', repository: 'со страницы репозитория', readme: 'из README' },
    criterion: 'Критерий', measured: 'У кандидата', bar: 'Требуется', result: 'Итог', pass: 'Соответствует', fail: 'Расхождение', unknown: 'Нет данных', yes: 'есть', no: 'нет',
    score: (value: number) => `Балл ${value} из 100`, passingScore: (mark: number) => `Проходной балл: ${mark}.`, static: 'Автоматическая статическая проверка. Код ещё никто не читал.', reviewed: 'Включает ревью агента со ссылками на код.',
    repositories: 'Проверенные репозитории', lines: (count: number) => `строк кода: ${count}`, pushed: (days: number) => `дней с последнего изменения: ${days}`, tutorial: 'похоже на учебный',
    live: 'Живые сайты', liveMissing: 'Не измерен', questions: 'Вопросы для интервью', flags: 'Требует проверки', share: 'Этой непубличной ссылкой можно поделиться.',
    screenshot: 'Мобильный снимок проверенного сайта', synthetic: 'Только помощь в решении. О найме решает человек.',
  },
  workspace: {
    resumes: 'Резюме в PDF, можно несколько',
    title: 'Кабинет команды', lede: 'Сравните до пяти кандидатов по одним и тем же критериям.', baseline: 'Ваш baseline.json', orPreset: 'Нет файла? Выберите готовый набор критериев.',
    urls: 'Ссылки GitHub: один кандидат в строке', submit: 'Сравнить', progress: (done: number, total: number) => `Проверено ${done} из ${total}`,
    empty: 'Кандидатов пока нет. Добавьте ссылки или резюме выше.', candidate: 'Кандидат', verdict: 'Вердикт', delta: 'К проходному баллу', repo: 'Проверенные репозитории', live: 'Сайт: скорость / SEO', flags: 'Требует проверки',
    filters: { tutorials: 'Скрыть тех, у кого только учебные проекты', live: 'Сайт измерен', meets: 'Только соответствующие критериям' }, open: 'Открыть отчёт',
    hidden: (count: number) => `Скрыто фильтрами: ${count}`,
  },
  docs: {
    title: 'Скилл для агента и CLI', requirements: 'Нужны Node 22.18 или новее, git и Google Chrome для проверки живых сайтов.',
    agents: 'Работа с агентом', claude: 'Скопируйте codebar-skill в .claude/skills/codebar, выполните там npm install и наберите /codebar.',
    other: 'Cursor, OpenCode, Gemini CLI: укажите агенту codebar-skill/SKILL.md и попросите проверить кандидата.',
    commands: 'Команды', commandsNote: 'Пакет ещё не опубликован: «codebar» ниже означает «npm run codebar -w codebar-skill --».', schema: 'Что лежит в baseline.json', schemaBody: 'Имена пакетов из публичного списка, измеренные числа, пороги и общие правила. Перед передачей свободный текст проверяется на секреты, URL и почту.',
  },
};

const uk: Dictionary = {
  nav: { sandbox: 'Перевірити', docs: 'Документація', workspace: 'Кабінет', language: 'Мова', theme: 'Перемкнути світлу або темну тему', skip: 'До вмісту' },
  meta: { title: 'CodeBar — кандидати, перевірені за вашим кодом', description: 'Критерії задає ваш репозиторій. Публічний код і живі сайти кандидатів вимірюються за ними.' },
  hero: { title: 'Перевірено за вашим кодом', lede: 'Критерії задає ваш репозиторій. Публічний код і живий сайт кандидата вимірюються за ними.' },
  form: {
    github: 'Посилання GitHub', resume: 'або резюме в PDF', auto: 'Досить одного: репозиторії та сайти знаходяться самі — у профілі, репозиторіях і резюме.', addSites: 'Додати сайт, який ми не знайдемо', sites: 'Адреси сайтів, по одній у рядку', preset: 'Критерії', submit: 'Перевірити', pending: 'Вимірюємо… до хвилини',
    presets: { 'strict-fullstack': 'Суворий TypeScript fullstack', 'performance-frontend': 'Швидкий фронтенд', 'indie-builder': 'Інді-розробник продуктів' },
    consent: 'Лише публічні дані. Перевіряйте тих, кого маєте причину оцінювати, і повідомляйте їх про це.',
  },
  errors: {
    invalid_resume: 'Це не читабельний PDF розміром до 5 МБ.', no_links: 'У резюме немає посилань на GitHub чи сайт. Додайте посилання на GitHub.', no_input: 'Вкажіть посилання GitHub або додайте резюме.',
    invalid_url: 'Це не адреса профілю чи репозиторію на github.com. Приклад: https://github.com/owner/repo',
    not_found: 'За цією адресою на GitHub немає публічного профілю чи репозиторію. Перевірте написання.',
    rate_limited: 'Ліміт запитів GitHub вичерпано. Повторіть за годину або задайте GITHUB_TOKEN на сервері.',
    unavailable: 'Не вдалося зв’язатися з GitHub. Повторіть за хвилину.',
    invalid_baseline: 'Це не коректний baseline.json. Створіть його командою «codebar baseline».',
    invalid_request: 'Запит неповний. Перевірте поля й повторіть.',
    too_many: 'Забагато перевірок з цієї адреси. Зачекайте кілька хвилин.',
  },
  sample: {
    caption: 'Приклад порівняння з вигаданими кандидатами', reportCaption: 'Приклад звіту про вигаданого кандидата', compareTitle: 'Кілька кандидатів поруч', tryTitle: 'Перевірте на своїх даних', tryLink: 'Перевірити справжній профіль', criterion: 'Критерій', candidate: 'Кандидат',
    rows: ['Суворість TypeScript', 'Тести', 'CI-пайплайн', 'Швидкість сайту'], noCode: 'Немає публічного коду. Це не мінус.', verdict: 'Вердикт', ask: 'Попросити приклад',
  },
  steps: {
    title: 'Як проходить перевірка',
    items: [
      ['Беремо критерії з вашого репозиторію', 'Скіл читає конфіги, файли правил і код на вашій машині та пише baseline.json: стек, суворість і пороги, без вашого коду.'],
      ['Додайте резюме або посилання на профілі', 'Скіл обирає оригінальні репозиторії, пропускає форки й навчальні заготовки та відкриває задеплоєні сайти. Код кандидата не встановлюється й не запускається.'],
      ['Перегляньте факти, потім проводьте інтерв’ю', 'За кожним критерієм видно, що знайдено в кандидата і що потрібно у вас. Питання для інтерв’ю побудовані на файлах самого кандидата.'],
    ],
  },
  roles: {
    title: 'Два читачі, один звіт',
    lead: { title: 'Техлідам', body: 'Встановіть скіл у репозиторій. Агент додасть смислове рев’ю з файлом і рядком для кожного висновку; вигадані посилання відхиляються.', action: 'Інструкція зі встановлення' },
    recruiter: { title: 'Рекрутерам', body: 'Завантажте файл критеріїв (baseline.json) від техліда, вставте посилання на профілі та порівняйте кандидатів в одній таблиці. Будь-який звіт можна надіслати посиланням.', action: 'Відкрити кабінет' },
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
      ['Резюме в PDF', 'Читається на сервері заради посилань та імені; файл не зберігається. Ім’я бачать у звіті всі, хто має посилання.'],
      ['Ваш вихідний код', 'Ніколи в CodeBar. Під час роботи з ШІ-агентом — провайдеру моделі, яким ви вже користуєтеся.'],
      ['baseline.json', 'Лише туди, куди ви його завантажите. Спершу прочитайте.'],
      ['Перевірки на цьому сайті', 'Сервер читає публічні дані GitHub і запитує Google PageSpeed про знайдені сайти. Звіт зберігається за непублічним посиланням.'],
    ],
  },
  install: { title: 'Запустіть на своєму репозиторії', note: 'Це прототип: пакет ще не опублікований, запускайте з копії репозиторію.' },
  footer: 'Допомога в рішенні, а не автоматичний найм.',
  notFound: { title: 'Сторінку не знайдено', body: 'За цією адресою немає ні сторінки, ні звіту. Перевірте посилання.', home: 'На головну' },
  report: {
    nothingFound: 'не знайдені', origins: { given: 'вказаний вами', resume: 'з резюме', profile: 'з профілю GitHub', repository: 'зі сторінки репозиторію', readme: 'з README' },
    criterion: 'Критерій', measured: 'У кандидата', bar: 'Потрібно', result: 'Підсумок', pass: 'Відповідає', fail: 'Розбіжність', unknown: 'Немає даних', yes: 'є', no: 'немає',
    score: (value: number) => `Бал ${value} зі 100`, passingScore: (mark: number) => `Прохідний бал: ${mark}.`, static: 'Автоматична статична перевірка. Код ще ніхто не читав.', reviewed: 'Містить рев’ю агента з посиланнями на код.',
    repositories: 'Перевірені репозиторії', lines: (count: number) => `рядків коду: ${count}`, pushed: (days: number) => `днів від останньої зміни: ${days}`, tutorial: 'схоже на навчальний',
    live: 'Живі сайти', liveMissing: 'Не виміряно', questions: 'Питання для інтерв’ю', flags: 'Потребує перевірки', share: 'Цим непублічним посиланням можна поділитися.',
    screenshot: 'Мобільний знімок перевіреного сайту', synthetic: 'Лише допомога в рішенні. Про найм вирішує людина.',
  },
  workspace: {
    resumes: 'Резюме в PDF, можна кілька',
    title: 'Кабінет команди', lede: 'Порівняйте до п’яти кандидатів за однаковими критеріями.', baseline: 'Ваш baseline.json', orPreset: 'Немає файлу? Оберіть готовий набір критеріїв.',
    urls: 'Посилання GitHub: один кандидат у рядку', submit: 'Порівняти', progress: (done: number, total: number) => `Перевірено ${done} з ${total}`,
    empty: 'Кандидатів ще немає. Додайте посилання або резюме вище.', candidate: 'Кандидат', verdict: 'Вердикт', delta: 'До прохідного бала', repo: 'Перевірені репозиторії', live: 'Сайт: швидкість / SEO', flags: 'Потребує перевірки',
    filters: { tutorials: 'Сховати тих, у кого лише навчальні проєкти', live: 'Сайт виміряно', meets: 'Лише відповідні критеріям' }, open: 'Відкрити звіт',
    hidden: (count: number) => `Сховано фільтрами: ${count}`,
  },
  docs: {
    title: 'Скіл для агента і CLI', requirements: 'Потрібні Node 22.18 або новіший, git і Google Chrome для перевірки живих сайтів.',
    agents: 'Робота з агентом', claude: 'Скопіюйте codebar-skill у .claude/skills/codebar, виконайте там npm install і наберіть /codebar.',
    other: 'Cursor, OpenCode, Gemini CLI: вкажіть агенту codebar-skill/SKILL.md і попросіть перевірити кандидата.',
    commands: 'Команди', commandsNote: 'Пакет ще не опублікований: «codebar» нижче означає «npm run codebar -w codebar-skill --».', schema: 'Що лежить у baseline.json', schemaBody: 'Назви пакетів з публічного списку, виміряні числа, пороги й загальні правила. Перед передачею вільний текст перевіряється на секрети, URL і пошту.',
  },
};

export const DICTIONARIES: Record<Locale, Dictionary> = { en, ru, uk };
export const INSTALL_COMMAND = 'npm install && npm run codebar -w codebar-skill -- baseline --repo <path-to-your-repo>';
