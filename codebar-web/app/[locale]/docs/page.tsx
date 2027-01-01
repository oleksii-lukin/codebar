import type { Locale } from '@codebar/skill/core/types';
import schema from '@codebar/skill/schemas/baseline.schema.json';
import { DICTIONARIES, INSTALL_COMMAND } from '@/lib/i18n';

const CODE = 'mt-4 overflow-x-auto whitespace-pre-wrap break-words rounded-[14px] bg-code p-6 text-base text-code-ink';
const COMMANDS = [
  'codebar baseline --repo <path>',
  'codebar check --repo <path>',
  'codebar audit <resume.pdf | github url> --repo <path> [--live <url>] [--lang ru]',
  'codebar assess <slug> <assessment.json> --repo <path>',
  'codebar leaderboard --repo <path>',
].join('\n');

export default async function DocsPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { docs } = DICTIONARIES[(await params).locale];
  return (
    <article className="mx-auto my-12 max-w-4xl rounded-[14px] bg-paper px-6 py-10 md:px-12 [&_h2]:headline [&_h2]:mb-3 [&_h2]:mt-12 [&_h2]:text-3xl [&_p]:max-w-[70ch]">
      <h1 className="headline text-4xl md:text-5xl">{docs.title}</h1>
      <p className="mt-4">{docs.requirements}</p>
      <pre tabIndex={0} className={CODE}><code>{INSTALL_COMMAND}</code></pre>
      <h2>{docs.agents}</h2>
      <p><b>Claude Code.</b> {docs.claude}</p>
      <p className="mt-3">{docs.other}</p>
      <h2>{docs.commands}</h2>
      <p>{docs.commandsNote}</p>
      <pre tabIndex={0} className={CODE}><code>{COMMANDS}</code></pre>
      <h2>{docs.schema}</h2>
      <p>{docs.schemaBody}</p>
      <pre tabIndex={0} className={`${CODE} max-h-96`}><code>{JSON.stringify(schema.properties, null, 2)}</code></pre>
    </article>
  );
}
