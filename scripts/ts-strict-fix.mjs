#!/usr/bin/env node
/**
 * TypeScript Strict Mode Auto-Fixer
 *
 * Parses `tsc --noEmit` output and applies safe automated fixes for
 * noImplicitAny and useUnknownInCatchVariables errors.
 *
 * Usage:
 *   node scripts/ts-strict-fix.mjs              # fix all auto-fixable errors
 *   node scripts/ts-strict-fix.mjs --dry-run    # preview without writing
 *   node scripts/ts-strict-fix.mjs --scan-only  # dump errors to ts-errors.json
 */

import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';

// ─── Config ─────────────────────────────────────────────────────────────────
const DRY_RUN = process.argv.includes('--dry-run');
const SCAN_ONLY = process.argv.includes('--scan-only');
const ROOT = process.cwd();

// ─── Parse tsc output ───────────────────────────────────────────────────────
function runTsc() {
  try {
    execSync('npx tsc --noEmit', { encoding: 'utf8', maxBuffer: 50 * 1024 * 1024 });
    return '';
  } catch (e) {
    return e.stdout || e.stderr || '';
  }
}

function parseTscOutput(raw) {
  const errors = [];
  const re = /^(.+?)\((\d+),(\d+)\): error (TS\d+): (.+)$/gm;
  let m;
  while ((m = re.exec(raw)) !== null) {
    errors.push({
      file: m[1].replace(/\\/g, '/'),
      line: parseInt(m[2], 10),
      col: parseInt(m[3], 10),
      code: m[4],
      message: m[5],
    });
  }
  return errors;
}

function groupByFile(errors) {
  const map = new Map();
  for (const err of errors) {
    if (!map.has(err.file)) map.set(err.file, []);
    map.get(err.file).push(err);
  }
  return map;
}

// ─── Text helpers ───────────────────────────────────────────────────────────
function isIdentChar(ch) {
  return /[a-zA-Z0-9_$]/.test(ch);
}

function findIdentEnd(line, colIdx) {
  let i = colIdx;
  while (i < line.length && isIdentChar(line[i])) i++;
  return i;
}

function findIdentStart(line, colIdx) {
  let i = colIdx;
  while (i >= 0 && isIdentChar(line[i])) i--;
  return i + 1;
}

function extractNameFromMessage(msg, prefix) {
  const m = msg.match(new RegExp(`${prefix} '([^']+)'`));
  return m ? m[1] : null;
}

// ─── Fix: TS7006 — Parameter implicitly has 'any' type ─────────────────────
function fixTS7006(lines, err) {
  const lineIdx = err.line - 1;
  const colIdx = err.col - 1;
  const line = lines[lineIdx];
  if (!line) return false;

  const identEnd = findIdentEnd(line, colIdx);

  // Check what comes after the identifier (skip whitespace)
  let afterIdent = identEnd;
  while (afterIdent < line.length && line[afterIdent] === ' ') afterIdent++;

  // Already has a type annotation
  if (line[afterIdent] === ':') return false;

  // Detect unparenthesized arrow function parameter: `param => ...`
  // When we add `: any`, we must also wrap in parens: `(param: any) => ...`
  // Otherwise `{param: any => ...}` is parsed as object key in JSX.
  const needsParens = isUnparenthesizedArrowParam(line, colIdx, identEnd);

  if (needsParens) {
    // `param => expr` → `(param: any) => expr`
    lines[lineIdx] = line.slice(0, colIdx) + '(' + line.slice(colIdx, identEnd) + ': any)' + line.slice(identEnd);
    return true;
  }

  // Has a default value: param = value → param: any = value
  if (line[afterIdent] === '=' && line[afterIdent + 1] !== '>') {
    lines[lineIdx] = line.slice(0, identEnd) + ': any ' + line.slice(afterIdent);
    return true;
  }

  // Normal case: insert `: any` after identifier
  lines[lineIdx] = line.slice(0, identEnd) + ': any' + line.slice(identEnd);
  return true;
}

function isUnparenthesizedArrowParam(line, colIdx, identEnd) {
  // Check if '=>' follows the identifier (possibly after whitespace)
  let afterIdent = identEnd;
  while (afterIdent < line.length && line[afterIdent] === ' ') afterIdent++;
  if (!(line[afterIdent] === '=' && line[afterIdent + 1] === '>')) return false;

  // '=>' follows. Check if there's a closing ')' between identEnd and '=>'.
  // If so, the param is already wrapped in arrow-function parens: `(param) =>`
  // If not, the param is bare: `map(param =>` or `{param =>` — needs wrapping.
  for (let i = identEnd; i < afterIdent; i++) {
    if (line[i] === ')') return false;
  }

  return true;
}

// ─── Fix: TS7031 — Binding element implicitly has 'any' type ────────────────
// Strategy: find the enclosing destructuring pattern and add `: any` after its
// closing bracket. We deduplicate by tracking which lines we've already fixed.
function fixTS7031Group(lines, errorsOnLine) {
  const lineIdx = errorsOnLine[0].line - 1;
  const line = lines[lineIdx];
  if (!line) return false;

  // Find the destructuring pattern: look for { ... } or [ ... ] that contains
  // the first error's column
  const firstCol = errorsOnLine[0].col - 1;

  // Walk backward from firstCol to find opening { or [
  let openBracket = -1;
  let bracketChar = '';
  for (let i = firstCol; i >= 0; i--) {
    if (line[i] === '{' || line[i] === '[') {
      openBracket = i;
      bracketChar = line[i];
      break;
    }
  }
  if (openBracket === -1) return false;

  const closingChar = bracketChar === '{' ? '}' : ']';

  // Find matching closing bracket
  let depth = 0;
  let closeBracket = -1;
  for (let i = openBracket; i < line.length; i++) {
    if (line[i] === bracketChar) depth++;
    if (line[i] === closingChar) {
      depth--;
      if (depth === 0) {
        closeBracket = i;
        break;
      }
    }
  }
  if (closeBracket === -1) return false;

  // Check if already has a type annotation after the closing bracket
  let afterClose = closeBracket + 1;
  while (afterClose < line.length && line[afterClose] === ' ') afterClose++;
  if (line[afterClose] === ':') return false;

  // Insert `: any` after closing bracket
  lines[lineIdx] = line.slice(0, closeBracket + 1) + ': any' + line.slice(closeBracket + 1);
  return true;
}

// ─── Fix: TS7018 — Object literal property implicitly has 'any' type ────────
function fixTS7018(lines, err) {
  const lineIdx = err.line - 1;
  const colIdx = err.col - 1;
  const line = lines[lineIdx];
  if (!line) return false;

  // Extract the implicit type from the error message
  const implicitType = err.message.match(/implicitly has an '([^']+)' type/)?.[1];
  if (!implicitType) return false;

  // Find the property name end
  const identEnd = findIdentEnd(line, colIdx);

  // Handle quoted property names like 'image/*'
  let propEnd = identEnd;
  if (line[colIdx] === "'") {
    propEnd = line.indexOf("'", colIdx + 1);
    if (propEnd === -1) return false;
    propEnd += 1;
  }

  // Find the colon separator after the property name
  let colonIdx = propEnd;
  while (colonIdx < line.length && line[colonIdx] !== ':') colonIdx++;
  if (colonIdx >= line.length) return false;

  // Find the value start (after the colon and whitespace)
  let valueStart = colonIdx + 1;
  while (valueStart < line.length && line[valueStart] === ' ') valueStart++;

  if (implicitType.endsWith('[]')) {
    // For array types, find the matching [] and add `as any[]`
    // Common pattern: `prop: []` or `prop: [item1, item2]`
    if (line[valueStart] === '[') {
      // Find matching ]
      let depth = 0;
      let bracketEnd = -1;
      for (let i = valueStart; i < line.length; i++) {
        if (line[i] === '[') depth++;
        if (line[i] === ']') {
          depth--;
          if (depth === 0) { bracketEnd = i; break; }
        }
      }
      if (bracketEnd !== -1) {
        // Check if already has `as` after the bracket
        let afterBracket = bracketEnd + 1;
        while (afterBracket < line.length && line[afterBracket] === ' ') afterBracket++;
        if (line.slice(afterBracket, afterBracket + 2) === 'as') return false;

        lines[lineIdx] = line.slice(0, bracketEnd + 1) + ' as any[]' + line.slice(bracketEnd + 1);
        return true;
      }
    }
    // For non-bracket values, find end of expression (next , or } or line end)
    return addAsAnyToValue(lines, lineIdx, valueStart, implicitType);
  }

  // For non-array 'any' type properties, add type assertion to the value
  return addAsAnyToValue(lines, lineIdx, valueStart, 'any');
}

function addAsAnyToValue(lines, lineIdx, valueStart, castType) {
  const line = lines[lineIdx];

  // Find end of value expression: scan for unmatched , or } taking into account
  // nested brackets, parens, template literals, and strings
  let depth = { paren: 0, bracket: 0, brace: 0 };
  let inString = false;
  let stringChar = '';
  let valueEnd = valueStart;

  for (let i = valueStart; i < line.length; i++) {
    const ch = line[i];

    if (inString) {
      if (ch === stringChar && line[i - 1] !== '\\') inString = false;
      continue;
    }

    if (ch === '"' || ch === "'" || ch === '`') {
      inString = true;
      stringChar = ch;
      continue;
    }

    if (ch === '(') depth.paren++;
    if (ch === ')') depth.paren--;
    if (ch === '[') depth.bracket++;
    if (ch === ']') depth.bracket--;
    if (ch === '{') depth.brace++;
    if (ch === '}') {
      if (depth.brace === 0) { valueEnd = i; break; }
      depth.brace--;
    }

    if (ch === ',' && depth.paren === 0 && depth.bracket === 0 && depth.brace === 0) {
      valueEnd = i;
      break;
    }

    valueEnd = i + 1;
  }

  // Trim trailing whitespace from value
  while (valueEnd > valueStart && line[valueEnd - 1] === ' ') valueEnd--;

  // Check if already has `as` before the end
  const valuePart = line.slice(valueStart, valueEnd);
  if (valuePart.includes(' as ')) return false;

  // Wrap the value: `value` → `value as any`
  lines[lineIdx] = line.slice(0, valueEnd) + ` as ${castType}` + line.slice(valueEnd);
  return true;
}

// ─── Fix: TS2339 — Property does not exist on type 'unknown' ────────────────
// Strategy: find the catch clause that owns this variable and add `: any`
function fixTS2339CatchGroup(lines, errors) {
  // All errors in this group are on the same catch variable.
  // Find the catch clause by searching backward from the first error line.
  const firstErrLine = Math.min(...errors.map(e => e.line)) - 1;
  let fixed = false;

  // Collect the variable names being accessed (the part before the dot)
  const catchVarNames = new Set();
  for (const err of errors) {
    const line = lines[err.line - 1];
    if (!line) continue;
    // Handle both regular `.prop` and optional chaining `?.prop`
    const dotIdx = err.col - 2; // col is 1-indexed; 0-indexed dot position
    if (dotIdx < 0) continue;
    if (line[dotIdx] !== '.' && line[dotIdx] !== '?') {
      continue;
    }
    // For optional chaining `?.prop`, the dot is at dotIdx and `?` is at dotIdx-1,
    // OR `?` is at dotIdx and `.` is at dotIdx+1. Normalize to find the char before the access.
    let scanStart = dotIdx;
    if (line[dotIdx] === '.' && dotIdx > 0 && line[dotIdx - 1] === '?') {
      scanStart = dotIdx - 2; // skip both `?.`
    } else if (line[dotIdx] === '.') {
      scanStart = dotIdx - 1; // skip `.`
    } else if (line[dotIdx] === '?' && dotIdx + 1 < line.length && line[dotIdx + 1] === '.') {
      scanStart = dotIdx - 1; // `?` is at dotIdx, `.` is implicit
    } else {
      continue;
    }

    // Walk backward to find the root identifier, handling `.` and `?.` chains
    let varStart = scanStart;
    while (varStart >= 0 && (isIdentChar(line[varStart]) || line[varStart] === '.' || line[varStart] === '?')) {
      varStart--;
    }
    varStart++;

    // Get just the root identifier (strip out `.` and `?`)
    const fullExpr = line.slice(varStart, scanStart + 1);
    const rootVar = fullExpr.replace(/[?.]/g, '').split(/[^a-zA-Z0-9_$]/)[0];
    if (rootVar) catchVarNames.add(rootVar);
  }

  // For each error, search backward from ITS line to find the owning catch clause
  const fixedCatches = new Set();
  for (const err of errors) {
    const errLineIdx = err.line - 1;
    const line = lines[errLineIdx];
    if (!line) continue;

    // Re-extract the root variable for this specific error
    const dotIdx = err.col - 2;
    if (dotIdx < 0) continue;
    let scanStart = dotIdx;
    if (line[dotIdx] === '.' && dotIdx > 0 && line[dotIdx - 1] === '?') {
      scanStart = dotIdx - 2;
    } else if (line[dotIdx] === '.') {
      scanStart = dotIdx - 1;
    } else if (line[dotIdx] === '?' && dotIdx + 1 < line.length && line[dotIdx + 1] === '.') {
      scanStart = dotIdx - 1;
    } else {
      continue;
    }
    let vs = scanStart;
    while (vs >= 0 && (isIdentChar(line[vs]) || line[vs] === '.' || line[vs] === '?')) vs--;
    vs++;
    const expr = line.slice(vs, scanStart + 1);
    const rootVar = expr.replace(/[?.]/g, '').split(/[^a-zA-Z0-9_$]/)[0];
    if (!rootVar) continue;

    // Search backward from this error's line for the catch clause
    for (let i = errLineIdx; i >= 0; i--) {
      const searchLine = lines[i];
      const catchRegex = new RegExp(`catch\\s*\\(\\s*${escapeRegex(rootVar)}\\s*\\)`);
      if (catchRegex.test(searchLine)) {
        const key = `${i}:${rootVar}`;
        if (fixedCatches.has(key)) break;
        fixedCatches.add(key);

        const replacement = searchLine.replace(
          new RegExp(`(catch\\s*\\(\\s*${escapeRegex(rootVar)})(\\s*\\))`),
          `$1: any$2`
        );
        if (replacement !== searchLine) {
          lines[i] = replacement;
          fixed = true;
        }
        break;
      }
    }
  }

  return fixed;
}

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// ─── Fix: TS7005 — Variable implicitly has 'any' type ──────────────────────
function fixTS7005(lines, err) {
  const lineIdx = err.line - 1;
  const colIdx = err.col - 1;
  const line = lines[lineIdx];
  if (!line) return false;

  // Extract the implicit type from the message
  const implicitType = err.message.match(/implicitly has an? '([^']+)' type/)?.[1] || 'any';
  const castType = implicitType.includes('|') ? `(${implicitType})` : implicitType;

  // The column points to the variable usage, not necessarily the declaration.
  // For TS7005, the variable's type couldn't be determined — we need to find its declaration.
  const varName = extractNameFromMessage(err.message, 'Variable');
  if (!varName) return false;

  // Search backward from the error line for the declaration of this variable
  for (let i = lineIdx; i >= Math.max(0, lineIdx - 500); i--) {
    const declLine = lines[i];
    // Match: let varName or const varName or var varName (with possible whitespace)
    const declRegex = new RegExp(`((?:let|const|var)\\s+)${escapeRegex(varName)}(\\s*[=;,)])`);
    const match = declLine.match(declRegex);
    if (match) {
      // Check if already typed
      const afterVar = declLine.indexOf(varName) + varName.length;
      let next = afterVar;
      while (next < declLine.length && declLine[next] === ' ') next++;
      if (declLine[next] === ':') return false; // Already typed

      // Insert type annotation
      lines[i] = declLine.slice(0, afterVar) + `: ${castType}` + declLine.slice(afterVar);
      return true;
    }
  }

  return false;
}

// ─── Fix: TS7034 — Variable type cannot be determined in some locations ─────
function fixTS7034(lines, err) {
  const lineIdx = err.line - 1;
  const colIdx = err.col - 1;
  const line = lines[lineIdx];
  if (!line) return false;

  // Extract the implicit type from the message
  const implicitType = err.message.match(/implicitly has type '([^']+)'/)?.[1] || 'any';

  const varName = extractNameFromMessage(err.message, 'Variable');
  if (!varName) return false;

  const identEnd = findIdentEnd(line, colIdx);

  // Check if already typed
  let afterIdent = identEnd;
  while (afterIdent < line.length && line[afterIdent] === ' ') afterIdent++;
  if (line[afterIdent] === ':') return false;

  lines[lineIdx] = line.slice(0, identEnd) + `: ${implicitType}` + line.slice(identEnd);
  return true;
}

// ─── Main processing ────────────────────────────────────────────────────────
function processFile(filePath, errors) {
  const absPath = path.resolve(ROOT, filePath);
  if (!fs.existsSync(absPath)) {
    return { fixed: 0, skipped: errors, file: filePath };
  }

  const content = fs.readFileSync(absPath, 'utf8');
  const lines = content.split('\n');
  let fixedCount = 0;
  const skipped = [];

  // Sort errors bottom-to-top, right-to-left for safe text mutation
  const sorted = [...errors].sort((a, b) => {
    if (b.line !== a.line) return b.line - a.line;
    return b.col - a.col;
  });

  // Pre-group TS7031 errors by line (they affect the same destructuring pattern)
  const ts7031ByLine = new Map();
  // Pre-group TS2339 errors by file (they'll share catch clauses)
  const ts2339Errors = [];

  const otherErrors = [];
  for (const err of sorted) {
    if (err.code === 'TS7031') {
      if (!ts7031ByLine.has(err.line)) ts7031ByLine.set(err.line, []);
      ts7031ByLine.get(err.line).push(err);
    } else if (err.code === 'TS2339' && err.message.includes("type 'unknown'")) {
      ts2339Errors.push(err);
    } else {
      otherErrors.push(err);
    }
  }

  // Fix TS2339 catch variables first (modifies lines above error locations)
  if (ts2339Errors.length > 0) {
    if (fixTS2339CatchGroup(lines, ts2339Errors)) {
      fixedCount += ts2339Errors.length;
    } else {
      skipped.push(...ts2339Errors);
    }
  }

  // Fix TS7031 groups (one fix per destructuring line)
  for (const [lineNum, group] of ts7031ByLine) {
    if (fixTS7031Group(lines, group)) {
      fixedCount += group.length;
    } else {
      skipped.push(...group);
    }
  }

  // Fix other errors (processed bottom-to-top)
  for (const err of otherErrors) {
    let result = false;
    switch (err.code) {
      case 'TS7006':
        result = fixTS7006(lines, err);
        break;
      case 'TS7018':
        result = fixTS7018(lines, err);
        break;
      case 'TS7005':
        result = fixTS7005(lines, err);
        break;
      case 'TS7034':
        result = fixTS7034(lines, err);
        break;
      default:
        skipped.push(err);
        continue;
    }

    if (result) {
      fixedCount++;
    } else {
      skipped.push(err);
    }
  }

  // Write back
  if (fixedCount > 0 && !DRY_RUN) {
    fs.writeFileSync(absPath, lines.join('\n'), 'utf8');
  }

  return { fixed: fixedCount, skipped, file: filePath };
}

// ─── Entry point ────────────────────────────────────────────────────────────
function main() {
  console.log('🔍 Running tsc --noEmit to collect errors...\n');
  const raw = runTsc();

  if (!raw.trim()) {
    console.log('✅ No TypeScript errors found! Build is clean.');
    process.exit(0);
  }

  const allErrors = parseTscOutput(raw);
  console.log(`Found ${allErrors.length} errors across the codebase.\n`);

  // Error summary by code
  const byCode = {};
  for (const e of allErrors) {
    byCode[e.code] = (byCode[e.code] || 0) + 1;
  }
  console.log('Error distribution:');
  for (const [code, count] of Object.entries(byCode).sort((a, b) => b[1] - a[1])) {
    console.log(`  ${code}: ${count}`);
  }
  console.log();

  if (SCAN_ONLY) {
    const outPath = path.join(ROOT, 'ts-errors.json');
    fs.writeFileSync(outPath, JSON.stringify(allErrors, null, 2));
    console.log(`📄 Errors written to ${outPath}`);
    process.exit(0);
  }

  // Process files
  const fileGroups = groupByFile(allErrors);
  let totalFixed = 0;
  let totalSkipped = 0;
  const allSkipped = [];

  console.log(`${DRY_RUN ? '🏜️  DRY RUN — ' : '🔧 '}Processing ${fileGroups.size} files...\n`);

  for (const [file, errors] of fileGroups) {
    const result = processFile(file, errors);
    totalFixed += result.fixed;
    totalSkipped += result.skipped.length;
    allSkipped.push(...result.skipped);

    if (result.fixed > 0) {
      console.log(`  ✅ ${file}: ${result.fixed} fixed` +
        (result.skipped.length > 0 ? `, ${result.skipped.length} skipped` : ''));
    }
  }

  console.log('\n' + '─'.repeat(60));
  console.log(`Total: ${totalFixed} fixed, ${totalSkipped} need manual attention`);

  if (totalSkipped > 0) {
    console.log('\nSkipped errors (manual fix needed):');
    const skippedByCode = {};
    for (const e of allSkipped) {
      const key = e.code;
      if (!skippedByCode[key]) skippedByCode[key] = [];
      skippedByCode[key].push(e);
    }
    for (const [code, errors] of Object.entries(skippedByCode)) {
      console.log(`\n  ${code} (${errors.length}):`);
      for (const e of errors.slice(0, 5)) {
        console.log(`    ${e.file}:${e.line} — ${e.message}`);
      }
      if (errors.length > 5) {
        console.log(`    ... and ${errors.length - 5} more`);
      }
    }
  }

  // Write remaining errors to file
  if (allSkipped.length > 0) {
    const outPath = path.join(ROOT, 'ts-errors-remaining.json');
    fs.writeFileSync(outPath, JSON.stringify(allSkipped, null, 2));
    console.log(`\n📄 Remaining errors written to ${outPath}`);
  }

  if (totalFixed > 0 && !DRY_RUN) {
    console.log('\n💡 Run `npx tsc --noEmit` again to verify. Some fixes may resolve cascading errors.');
  }
}

main();
