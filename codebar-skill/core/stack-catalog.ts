/**
 * Public package names that may appear in a baseline. Anything else in a company's manifests
 * (internal packages in particular) is never copied.
 */
export const STACK_CATALOG = {
  frameworks: {
    next: 'Next.js', react: 'React', vue: 'Vue', nuxt: 'Nuxt', svelte: 'Svelte', '@angular/core': 'Angular',
    express: 'Express', fastify: 'Fastify', '@nestjs/core': 'NestJS', hono: 'Hono', tailwindcss: 'Tailwind CSS',
    astro: 'Astro', 'react-native': 'React Native',
  },
  testing: { vitest: 'Vitest', jest: 'Jest', '@playwright/test': 'Playwright', cypress: 'Cypress', mocha: 'Mocha' },
  stateManagement: {
    zustand: 'Zustand', '@tanstack/react-query': 'TanStack Query', '@reduxjs/toolkit': 'Redux Toolkit',
    redux: 'Redux', mobx: 'MobX', jotai: 'Jotai', pinia: 'Pinia',
  },
  validation: { zod: 'Zod', valibot: 'Valibot', yup: 'Yup', joi: 'Joi', ajv: 'Ajv' },
} satisfies Record<string, Record<string, string>>;

export type StackCategory = keyof typeof STACK_CATALOG;

export function detectStack(category: StackCategory, dependencies: string[]): string[] {
  const catalog: Record<string, string> = STACK_CATALOG[category];
  return dependencies.filter((name) => Object.hasOwn(catalog, name)).map((name) => catalog[name]);
}
