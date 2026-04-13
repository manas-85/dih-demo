import { readFile } from 'node:fs/promises';
import path from 'node:path';

import { NextRequest, NextResponse } from 'next/server';

/** Allowed root directories that can be served */
const ALLOWED_ROOTS = ['docs', '.claude'];

export async function GET(request: NextRequest) {
  const filePath = request.nextUrl.searchParams.get('file');

  if (!filePath) {
    return NextResponse.json({ error: 'Missing "file" query parameter' }, { status: 400 });
  }

  // Normalise to forward slashes and resolve
  const normalised = filePath.replace(/\\/g, '/');
  const rootSegment = normalised.split('/')[0];

  if (!ALLOWED_ROOTS.includes(rootSegment)) {
    return NextResponse.json({ error: 'Access denied' }, { status: 403 });
  }

  const resolved = path.resolve(process.cwd(), normalised);
  const projectRoot = path.resolve(process.cwd());

  // Prevent path traversal
  if (!resolved.startsWith(projectRoot)) {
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
