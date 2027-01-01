import type { Locale } from '@codebar/skill/core/types';
import { WorkspaceBoard } from '@/components/workspace-board';
import { DICTIONARIES } from '@/lib/i18n';

export default async function WorkspacePage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const { workspace } = DICTIONARIES[locale];
  return (
    <div className="mx-auto max-w-[1328px] px-5 py-10 md:px-14">
      <h1 className="headline text-6xl md:text-8xl">{workspace.title}</h1>
      <p className="mb-8 mt-3 text-xl">{workspace.lede}</p>
      <WorkspaceBoard locale={locale} />
    </div>
  );
}
