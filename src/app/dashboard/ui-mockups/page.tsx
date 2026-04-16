import { readdir } from 'node:fs/promises';
import path from 'node:path';

import { MockupsGallery } from './mockups-gallery';

const ROUTE_PREFIX = '/dashboard/ui-mockups';
const ROOT_DIR = path.join(process.cwd(), 'src', 'app', 'dashboard', 'ui-mockups');
const DOCS_DIR = path.join(process.cwd(), 'docs');
const CLAUDE_DIR = path.join(process.cwd(), '.claude');

export interface DocEntry {
  name: string;
  fileName: string;
  folder: string | null;
  /** Relative path from project root, e.g. "docs/SECURITY.md" */
  filePath: string;
}

async function collectMockupRoutes(currentDir: string, segments: string[] = []): Promise<string[]> {
  let entries;
  try {
    entries = await readdir(currentDir, { withFileTypes: true });
  } catch {
    return [];
  }
  const routes: string[] = [];

  for (const entry of entries) {
    if (entry.isDirectory()) {
      const childDir = path.join(currentDir, entry.name);
      const childRoutes = await collectMockupRoutes(childDir, [...segments, entry.name]);
      routes.push(...childRoutes);
      continue;
    }

    if (entry.isFile() && entry.name === 'page.tsx' && segments.length > 0) {
      routes.push(`${ROUTE_PREFIX}/${segments.join('/')}`);
    }
  }

  return routes;
}

async function collectDocs(
  dir: string,
  rootPrefix: string,
  folder: string | null = null,
): Promise<DocEntry[]> {
  let entries;
  try {
    entries = await readdir(dir, { withFileTypes: true });
  } catch {
    return [];
  }
  const docs: DocEntry[] = [];

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);

    if (entry.isDirectory()) {
      const childDocs = await collectDocs(fullPath, rootPrefix, entry.name);
      docs.push(...childDocs);
      continue;
    }

    if (entry.isFile() && /\.(md|mdx|txt|json)$/i.test(entry.name)) {
      const nameWithoutExt = entry.name.replace(/\.(md|mdx|txt|json)$/i, '');
      const formatted = nameWithoutExt
        .replace(/[-_]/g, ' ')
        .replace(/\b\w/g, (c) => c.toUpperCase());

      const relativePath = folder ? `${rootPrefix}/${folder}/${entry.name}` : `${rootPrefix}/${entry.name}`;

      docs.push({ name: formatted, fileName: entry.name, folder, filePath: relativePath });
    }
  }

  return docs;
}

export default async function Page() {
  const [routes, docs, claudeFiles] = await Promise.all([
    collectMockupRoutes(ROOT_DIR).then((r) => r.sort((a, b) => a.localeCompare(b))),
    collectDocs(DOCS_DIR, 'docs').then((d) => d.sort((a, b) => a.name.localeCompare(b.name))),
    collectDocs(CLAUDE_DIR, '.claude').then((d) => d.sort((a, b) => a.name.localeCompare(b.name))),
  ]);

  return <MockupsGallery routes={routes} docs={docs} claudeFiles={claudeFiles} />;
}
