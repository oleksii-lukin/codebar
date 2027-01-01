'use client';

import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import type { Locale } from '@codebar/skill/core/types';
import { DICTIONARIES } from '@/lib/i18n';
import { requestAudit } from '@/lib/request-audit';

export function SandboxForm({ locale }: { locale: Locale }) {
  const dictionary = DICTIONARIES[locale];
  const { form } = dictionary;
  const router = useRouter();
  const [isPending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submitAudit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    setPending(true);
    setError(null);
    const result = await requestAudit(fields);
    if ('id' in result) {
      router.push(`/${locale}/report/${result.id}`);
      return;
    }
    setPending(false);
    setError(dictionary.errors[result.error]);
  }

  return (
    <form onSubmit={submitAudit} className="grid gap-x-3 gap-y-2 md:grid-cols-[1.5fr_1.2fr_1fr_auto] md:items-end">
      <label className="font-bold">{form.github}
        <input name="githubUrl" required autoComplete="off" placeholder="https://github.com/owner" className="field mt-1 font-normal" />
      </label>
      <label className="font-bold">{form.live}
        <input name="liveUrl" type="url" autoComplete="off" placeholder="https://" className="field mt-1 font-normal" />
      </label>
      <label className="font-bold">{form.preset}
        <select name="preset" className="field mt-1 font-normal">
          {Object.entries(form.presets).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
        </select>
      </label>
      <button disabled={isPending} className="action">{isPending ? form.pending : form.submit}</button>
      <p role="alert" className="font-bold text-stamp empty:hidden md:col-span-4">{error}</p>
      <p className="text-sm md:col-span-4">{form.consent}</p>
    </form>
  );
}
