import { readFile } from 'node:fs/promises';
import path from 'node:path';

import { NextRequest, NextResponse } from 'next/server';

/** Allowed root directories that can be served */
const ALLOWED_ROOTS = new Set(['docs', '.claude']);

export async function GET(request: NextRequest) {
  const filePath = request.nextUrl.searchParams.get('file');

  if (!filePath) {
    return NextResponse.json({ error: 'Missing "file" query parameter' }, { status: 400 });
  }

  // Normalise to forward slashes and resolve
  const normalised = filePath.replace(/\\/g, '/');
  const [rootSegment, ...restSegments] = normalised.split('/');

  if (!ALLOWED_ROOTS.has(rootSegment)) {
    return NextResponse.json({ error: 'Access denied' }, { status: 403 });
  }

  // Keep file access statically scoped to explicit allowlisted roots.
  const allowedRootDir = path.resolve(process.cwd(), rootSegment);
  const relativePathWithinRoot = restSegments.join('/');
  const resolved = path.resolve(allowedRootDir, relativePathWithinRoot);

  // Prevent path traversal
  const inAllowedRoot = resolved === allowedRootDir || resolved.startsWith(`${allowedRootDir}${path.sep}`);
  if (!inAllowedRoot) {
    return NextResponse.json({ error: 'Access denied' }, { status: 403 });
  }

  try {
    const content = await readFile(resolved, 'utf-8');
    const ext = path.extname(resolved).toLowerCase();

    const contentType =
      ext === '.json'
        ? 'application/json'
        : ext === '.md' || ext === '.mdx'
          ? 'text/markdown; charset=utf-8'
          : 'text/plain; charset=utf-8';

    return new NextResponse(content, {
      headers: { 'Content-Type': contentType },
    });
  } catch {
    return NextResponse.json({ error: 'File not found' }, { status: 404 });
  }
}
