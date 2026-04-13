import { readdir } from 'node:fs/promises';
import path from 'node:path';

import { MockupsGallery } from './mockups-gallery';

const ROUTE_PREFIX = '/dashboard/ui-mockups';
const ROOT_DIR = path.join(process.cwd(), 'src', 'app', 'dashboard', 'ui-mockups');

async function collectMockupRoutes(currentDir: string, segments: string[] = []): Promise<string[]> {
  const entries = await readdir(currentDir, { withFileTypes: true });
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

export default async function Page() {
  const routes = (await collectMockupRoutes(ROOT_DIR)).sort((a, b) => a.localeCompare(b));

  return <MockupsGallery routes={routes} />;
}
