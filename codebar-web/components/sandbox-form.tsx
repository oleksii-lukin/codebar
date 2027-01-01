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
    const fields = new FormData(event.currentTarget);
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
    <form onSubmit={submitAudit} className="grid gap-x-3 gap-y-3 md:grid-cols-2 md:items-end">
      <label className="font-bold">{form.github}
        <input name="githubUrl" autoComplete="off" placeholder="https://github.com/owner" className="field mt-1 font-normal" />
      </label>
      <label className="font-bold">{form.resume}
        <input name="resume" type="file" accept="application/pdf,.pdf" className="field mt-1 font-normal" />
      </label>
      <p className="text-base md:col-span-2">{form.auto}</p>
      <details className="md:col-span-2">
        <summary className="cursor-pointer font-bold underline">{form.addSites}</summary>
        <label className="mt-2 block">{form.sites}
          <textarea name="liveUrls" rows={2} placeholder="https://" className="field mt-1 block" />
        </label>
      </details>
      <label className="font-bold">{form.preset}
        <select name="preset" className="field mt-1 font-normal">
          {Object.entries(form.presets).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
        </select>
      </label>
      <button disabled={isPending} className="action">{isPending ? form.pending : form.submit}</button>
      <p role="alert" className="font-bold text-alert empty:hidden md:col-span-2">{error}</p>
      <p className="text-sm md:col-span-2">{form.consent}</p>
    </form>
  );
}
