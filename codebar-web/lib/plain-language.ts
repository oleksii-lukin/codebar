import type { CheckId, Locale, VerdictStatus } from '@codebar/skill/core/types';

/** Report wording for readers without an engineering background. */
export interface PlainLanguage {
  tabs: { label: string; recruiter: string; tech: string };
  headline: Record<VerdictStatus, string>;
  confirmed: string;
  ask: string;
  unchecked: string;
  nothingConfirmed: string;
  generalQuestion: string;
  note: string;
  checks: Record<CheckId, { confirmed: string; topic: string; question: string }>;
}

export const PLAIN_LANGUAGE: Record<Locale, PlainLanguage> = {
  en: {
    tabs: { label: 'Report view', recruiter: 'For recruiters', tech: 'For tech leads' },
    headline: { STRONG_HIRE: 'a strong match with your criteria', MEETS_BAR: 'meets your criteria', BELOW_BAR: 'a few things to discuss in the interview', INSUFFICIENT_EVIDENCE: 'too little public work to tell' },
    confirmed: 'What is confirmed', ask: 'What to ask', unchecked: 'Could not be checked', nothingConfirmed: 'Nothing could be confirmed from public data yet.',
    generalQuestion: 'Tell us about something that broke in your project. How did you find it and fix it?',
    note: 'This helps you decide; it does not decide. Numbers and links to code are on the tech lead tab.',
    checks: {
      language: { confirmed: 'Uses the same main programming language as your team', topic: 'programming language', question: 'How much have you worked with the language our team uses?' },
      strictTypeScript: { confirmed: 'Has strict safety checks for code switched on', topic: 'strict code checks', question: 'How do you catch mistakes before the program runs?' },
      anyUsage: { confirmed: 'Rarely switches off type checking', topic: 'type checking', question: 'When do you decide to skip type checking, and why?' },
      suppressions: { confirmed: 'Does not silence code warnings without explaining why', topic: 'silenced warnings', question: 'Some warnings are switched off without a note. What was behind that?' },
      tests: { confirmed: 'Projects include automated tests', topic: 'automated tests', question: 'How do you check that a change did not break anything?' },
      frameworks: { confirmed: 'Works with the same main tools as your team', topic: 'main tools', question: 'Which tools like ours have you used, and how quickly did you learn the last new one?' },
      validation: { confirmed: 'Checks incoming data before using it', topic: 'checking incoming data', question: 'What happens in your app when it receives wrong data?' },
      componentSize: { confirmed: 'Keeps files small and readable', topic: 'file size', question: 'Tell us about the largest file in your project. What would you change in it?' },
      continuousIntegration: { confirmed: 'Changes are checked automatically', topic: 'automatic checks of changes', question: 'What happens between writing a change and users getting it?' },
      httpHealth: { confirmed: 'The live site opens', topic: 'whether the site opens', question: 'The live site did not open properly. Is it still maintained?' },
      performance: { confirmed: 'The live site is fast', topic: 'site speed', question: 'The live site loads slowly. What would you look at first?' },
      accessibility: { confirmed: 'The site is usable by people with disabilities', topic: 'accessibility', question: 'How do you make sure people with disabilities can use your site?' },
      seoMeta: { confirmed: 'The site has a proper title and description for search', topic: 'search title and description', question: 'How should your site look in search results and shared links?' },
      mobileLayout: { confirmed: 'The site fits a phone screen', topic: 'phone layout', question: 'How do you check the site on phones?' },
      consoleErrors: { confirmed: 'The site runs without visible errors', topic: 'browser errors', question: 'The site reports errors in the browser. Did you know, and how would you find them?' },
    },
  },
  ru: {
    tabs: { label: 'Вид отчёта', recruiter: 'Для рекрутера', tech: 'Для техлида' },
    headline: { STRONG_HIRE: 'сильное совпадение с вашими критериями', MEETS_BAR: 'соответствует вашим критериям', BELOW_BAR: 'есть что уточнить на интервью', INSUFFICIENT_EVIDENCE: 'открытых работ слишком мало для вывода' },
    confirmed: 'Что подтверждается', ask: 'О чём спросить', unchecked: 'Не удалось проверить', nothingConfirmed: 'По открытым данным пока ничего подтвердить не удалось.',
    generalQuestion: 'Расскажите, что ломалось в вашем проекте. Как вы это обнаружили и исправили?',
    note: 'Это помощь в решении, а не решение. Цифры и ссылки на код — на вкладке «Для техлида».',
    checks: {
      language: { confirmed: 'Пишет на том же основном языке, что и ваша команда', topic: 'язык программирования', question: 'Сколько вы работали с языком, на котором пишет наша команда?' },
      strictTypeScript: { confirmed: 'Включены строгие проверки кода на ошибки', topic: 'строгие проверки кода', question: 'Как вы находите ошибки до того, как программа запущена?' },
      anyUsage: { confirmed: 'Редко отключает проверку типов', topic: 'проверка типов', question: 'Когда вы решаете обойти проверку типов и почему?' },
      suppressions: { confirmed: 'Не глушит предупреждения о коде без объяснения', topic: 'отключённые предупреждения', question: 'Часть предупреждений отключена без пояснения. Что за этим стояло?' },
      tests: { confirmed: 'В проектах есть автоматические тесты', topic: 'автоматические тесты', question: 'Как вы проверяете, что изменения ничего не сломали?' },
      frameworks: { confirmed: 'Работает с теми же основными инструментами, что и команда', topic: 'основные инструменты', question: 'Какими похожими инструментами вы пользовались и как быстро освоили последний новый?' },
      validation: { confirmed: 'Проверяет входящие данные перед использованием', topic: 'проверка входящих данных', question: 'Что произойдёт в вашем приложении, если придут неверные данные?' },
      componentSize: { confirmed: 'Держит файлы небольшими и читаемыми', topic: 'размер файлов', question: 'Расскажите о самом крупном файле проекта. Что бы вы в нём переделали?' },
      continuousIntegration: { confirmed: 'Изменения проверяются автоматически', topic: 'автопроверка изменений', question: 'Что происходит между написанием изменения и его появлением у пользователей?' },
      httpHealth: { confirmed: 'Сайт открывается', topic: 'открывается ли сайт', question: 'Сайт не открылся как следует. Он ещё поддерживается?' },
      performance: { confirmed: 'Сайт быстро загружается', topic: 'скорость сайта', question: 'Сайт загружается медленно. Что бы вы проверили в первую очередь?' },
      accessibility: { confirmed: 'Сайтом могут пользоваться люди с ограничениями', topic: 'доступность сайта', question: 'Как вы убеждаетесь, что сайтом могут пользоваться люди с ограничениями?' },
      seoMeta: { confirmed: 'У сайта есть заголовок и описание для поиска', topic: 'заголовок и описание для поиска', question: 'Как ваш сайт должен выглядеть в поиске и в присланной ссылке?' },
      mobileLayout: { confirmed: 'Сайт помещается на экране телефона', topic: 'вид на телефоне', question: 'Как вы проверяете сайт на телефонах?' },
      consoleErrors: { confirmed: 'Сайт работает без заметных ошибок', topic: 'ошибки в браузере', question: 'Сайт сообщает об ошибках в браузере. Вы знали о них и как бы их нашли?' },
    },
  },
  uk: {
    tabs: { label: 'Вигляд звіту', recruiter: 'Для рекрутера', tech: 'Для техліда' },
    headline: { STRONG_HIRE: 'сильний збіг з вашими критеріями', MEETS_BAR: 'відповідає вашим критеріям', BELOW_BAR: 'є що уточнити на інтерв’ю', INSUFFICIENT_EVIDENCE: 'відкритих робіт замало для висновку' },
    confirmed: 'Що підтверджується', ask: 'Про що запитати', unchecked: 'Не вдалося перевірити', nothingConfirmed: 'За відкритими даними поки нічого підтвердити не вдалося.',
    generalQuestion: 'Розкажіть, що ламалося у вашому проєкті. Як ви це виявили й виправили?',
    note: 'Це допомога в рішенні, а не рішення. Цифри та посилання на код — на вкладці «Для техліда».',
    checks: {
      language: { confirmed: 'Пише тією самою основною мовою, що й ваша команда', topic: 'мова програмування', question: 'Скільки ви працювали з мовою, якою пише наша команда?' },
      strictTypeScript: { confirmed: 'Увімкнено суворі перевірки коду на помилки', topic: 'суворі перевірки коду', question: 'Як ви знаходите помилки до того, як програму запущено?' },
      anyUsage: { confirmed: 'Рідко вимикає перевірку типів', topic: 'перевірка типів', question: 'Коли ви вирішуєте обійти перевірку типів і чому?' },
      suppressions: { confirmed: 'Не глушить попередження про код без пояснення', topic: 'вимкнені попередження', question: 'Частину попереджень вимкнено без пояснення. Що за цим стояло?' },
      tests: { confirmed: 'У проєктах є автоматичні тести', topic: 'автоматичні тести', question: 'Як ви перевіряєте, що зміни нічого не зламали?' },
      frameworks: { confirmed: 'Працює з тими самими основними інструментами, що й команда', topic: 'основні інструменти', question: 'Якими схожими інструментами ви користувалися і як швидко освоїли останній новий?' },
      validation: { confirmed: 'Перевіряє вхідні дані перед використанням', topic: 'перевірка вхідних даних', question: 'Що станеться у вашому застосунку, якщо прийдуть неправильні дані?' },
      componentSize: { confirmed: 'Тримає файли невеликими й читабельними', topic: 'розмір файлів', question: 'Розкажіть про найбільший файл проєкту. Що б ви в ньому переробили?' },
      continuousIntegration: { confirmed: 'Зміни перевіряються автоматично', topic: 'автоперевірка змін', question: 'Що відбувається між написанням зміни та її появою в користувачів?' },
      httpHealth: { confirmed: 'Сайт відкривається', topic: 'чи відкривається сайт', question: 'Сайт не відкрився як слід. Його ще підтримують?' },
      performance: { confirmed: 'Сайт швидко завантажується', topic: 'швидкість сайту', question: 'Сайт завантажується повільно. Що б ви перевірили насамперед?' },
      accessibility: { confirmed: 'Сайтом можуть користуватися люди з обмеженнями', topic: 'доступність сайту', question: 'Як ви переконуєтеся, що сайтом можуть користуватися люди з обмеженнями?' },
      seoMeta: { confirmed: 'У сайту є заголовок і опис для пошуку', topic: 'заголовок і опис для пошуку', question: 'Як ваш сайт має виглядати в пошуку та в надісланому посиланні?' },
      mobileLayout: { confirmed: 'Сайт вміщується на екрані телефона', topic: 'вигляд на телефоні', question: 'Як ви перевіряєте сайт на телефонах?' },
      consoleErrors: { confirmed: 'Сайт працює без помітних помилок', topic: 'помилки в браузері', question: 'Сайт повідомляє про помилки в браузері. Ви знали про них і як би їх знайшли?' },
    },
  },
};
