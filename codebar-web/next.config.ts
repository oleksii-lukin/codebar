import { join } from 'node:path';
import type { NextConfig } from 'next';

const config: NextConfig = {
  transpilePackages: ['@codebar/skill'],
  // The TypeScript compiler API parses candidate code on the server and must not be bundled.
  serverExternalPackages: ['typescript', 'unpdf'],
  outputFileTracingRoot: join(import.meta.dirname, '..'),
  poweredByHeader: false,
};

export default config;
