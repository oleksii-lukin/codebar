import { lstat, readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { isEvidencePath, type SourceFile } from '../core/index.ts';

const MAX_FILE_BYTES = 200_000;
const MAX_FILES = 4000;
const SKIPPED_DIRECTORIES = new Set(['.git', 'node_modules', 'vendor', 'dist', 'build', '.next', 'coverage']);

/** Walks a directory without following symlinks: a candidate repository must not reach files outside itself. */
export async function readSourceFiles(root: string): Promise<SourceFile[]> {
  const files: SourceFile[] = [];
  const walk = async (relative: string): Promise<void> => {
    for (const entry of await readdir(join(root, relative), { withFileTypes: true })) {
      const path = relative ? `${relative}/${entry.name}` : entry.name;
      if (entry.isDirectory() && !SKIPPED_DIRECTORIES.has(entry.name)) await walk(path);
      if (!entry.isFile() || files.length >= MAX_FILES || !isEvidencePath(path)) continue;
      const stats = await lstat(join(root, path));
      if (stats.size <= MAX_FILE_BYTES) files.push({ path, content: await readFile(join(root, path), 'utf8') });
    }
  };
  await walk('');
  return files;
}
