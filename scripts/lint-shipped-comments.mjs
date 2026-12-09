#!/usr/bin/env node
// Comment lint over exactly what a buyer installs: every code file inside the
// registry items in registry-data/ (free, premium, design systems, templates).
// Shipped code carries almost no comments (skills/code-comments.md); this fails
// the build on the kinds that must never reach a buyer. Only local, preflight,
// preview and development builds fail; any other CI or Vercel build reports,
// so a rollback always builds.
//
//   node scripts/lint-shipped-comments.mjs                 registry-data/ (the build)
//   node scripts/lint-shipped-comments.mjs --files a.tsx…  source files (while editing)

import { readFileSync, readdirSync } from 'node:fs'
import { createHash } from 'node:crypto'
import ts from 'typescript'

const DATA_DIR = 'registry-data'
const CODE_FILE = /\.(tsx?|jsx?|mjs|cjs)$/
// Brain items are the system's rule books, shipped on purpose as prose and tools.
const SKIP_ITEM = /-brain$/
const MAX_LINES = 2
const MAX_WIDTH = 90

const RULES = [
  ['internal file', /(?<![\w.])[\w-]{3,}\.md\b(?![.\w(\[])|\bfoundations\/|\bdesign-systems\/|\b_tools\/|\b_skills\/|\bsupervisor\/|aicanvas-premium|aicanvas-devtools|\bCLAUDE\b/],
  ['internal note', /\bthe brain\b|\bbrain's\b|\bponytail\b/i],
  ['internal note', /\b(TODO|FIXME|HACK|XXX)\b/],
  ['who decided', /\bhis (call|words?|ruling|correction|report|ask)\b|\bhe (ruled|wanted|asked|said)\b|\bmaintainer\b|\bper him\b|\bowner'?s (call|ruling|decision|words?)\b/i],
  ['who decided', /\bRULED\b/],
  ['history', /(?<!e\.g\.,? |['"`])\b20\d\d-[01]\d-[0-3]\d\b|\bwas changed\b|\bwe (changed|moved|switched|removed)\b/i],
  ['banner', /^\s*(\/\/|\/?\*+)\s*[=\-─━#*]{6,}/m],
]
// Legal notices keep their wording and shape; only the content rules read them.
const NOTICE = /\blicen[cs]e\b|\bcopyright\b|\bMIT\b|\bproprietary\b|third[- ]party|\bSPDX\b/i
// Read by tools: the design checker's allow comments, setup lines and directives.
const ALLOW = /^\s*\/[/*]\s*andromeda-allow\b/
const TOOLING = /^\s*\/\/\s*(npm install|font:|font-pkg:)|eslint-|@ts-|prettier-ignore|webpackChunkName/
const KEEP_DOC = /@typedef|@property|@param|@returns?|@deprecated|@example/

function commentsOf(src, name) {
  const kind = /\.tsx$|\.jsx$/.test(name) ? ts.ScriptKind.TSX : ts.ScriptKind.TS
  const sf = ts.createSourceFile(name, src, ts.ScriptTarget.Latest, false, kind)
  const found = new Map()
  const propDocs = new Set()
  // Text that only looks like a comment: JSX text and string or template literals.
  const literal = []
  const LITERAL = new Set([ts.SyntaxKind.JsxText, ts.SyntaxKind.StringLiteral, ts.SyntaxKind.NoSubstitutionTemplateLiteral, ts.SyntaxKind.TemplateHead, ts.SyntaxKind.TemplateMiddle, ts.SyntaxKind.TemplateTail])
  // An empty {/* … */} in JSX: the braces are on the comment's line, so they count.
  const jsxSlots = new Set()
  const visit = (node) => {
    if (node.kind === ts.SyntaxKind.JsxExpression && !node.expression) {
      const at = node.getStart(sf) + 1
      for (const r of [...(ts.getTrailingCommentRanges(src, at) ?? []), ...(ts.getLeadingCommentRanges(src, at) ?? [])]) {
        const line = (pos) => sf.getLineAndCharacterOfPosition(pos).line
        if (line(node.getStart(sf)) === line(r.pos) && line(r.pos) === line(r.end) && line(node.end) === line(r.end)) jsxSlots.add(r.pos)
      }
    }
    if (LITERAL.has(node.kind)) literal.push([node.kind === ts.SyntaxKind.JsxText ? node.pos : node.getStart(sf), node.end])
    for (const r of ts.getLeadingCommentRanges(src, node.pos) ?? []) {
      found.set(r.pos, r)
      if (ts.isPropertySignature(node) || ts.isPropertyDeclaration(node)) propDocs.add(r.pos)
    }
    for (const r of ts.getTrailingCommentRanges(src, node.end) ?? []) found.set(r.pos, r)
    for (const child of node.getChildren(sf)) visit(child)
  }
  visit(sf)
  const line = (pos) => sf.getLineAndCharacterOfPosition(pos).line + 1
  const inLiteral = (pos) => literal.some(([a, b]) => pos >= a && pos < b)
  return [...found.values()]
    .filter((r) => !inLiteral(r.pos))
    .sort((a, b) => a.pos - b.pos)
    .map((r) => ({ text: src.slice(r.pos, r.end), start: line(r.pos), end: line(r.end), line: r.kind === ts.SyntaxKind.SingleLineCommentTrivia, propDoc: propDocs.has(r.pos), own: /(^|\n)[ \t]*$/.test(src.slice(Math.max(0, r.pos - 200), r.pos)), jsx: jsxSlots.has(r.pos) }))
}

// Consecutive // lines on their own lines read as one comment, judged as a whole.
// Trailing comments after code stay single, and an andromeda-allow line opens its own run.
function paragraphs(comments) {
  const out = []
  for (const c of comments) {
    const prev = out.at(-1)
    const opensAllow = /^\/\/\s*andromeda-allow\b/.test(c.text)
    if (c.line && c.own && prev?.line && prev.own && prev.end === c.start - 1 && !opensAllow) { prev.text += '\n' + c.text; prev.end = c.end }
    else out.push({ ...c })
  }
  return out
}

function lint(src, name) {
  const found = []
  for (const p of paragraphs(commentsOf(src, name))) {
    if (ALLOW.test(p.text)) continue
    const notice = NOTICE.test(p.text)
    const kept = p.line ? p.text.split('\n').filter((l) => !TOOLING.test(l)) : TOOLING.test(p.text) ? [] : p.text.split('\n')
    if (!kept.length) continue
    const text = kept.join('\n')
    const flat = text.replace(/\s+/g, ' ').slice(0, 100)
    const prose = text.replace(/https?:\/\/\S+/g, '').replace(notice ? /\b(LICENSE|NOTICES?|COPYING|THIRD[_-]PARTY)[\w-]*(\.(md|txt))?\b/gi : /$^/, '')
    for (const [rule, re] of RULES) if (!(notice && rule === 'banner') && re.test(prose)) found.push({ line: p.start, rule, flat })
    if (notice) continue
    // Typedef and prop docs feed the props table, so their shape is the API's, not ours.
    if (text.startsWith('/**') && (KEEP_DOC.test(text) || p.propDoc)) continue
    const lines = p.line ? kept.length : p.end - p.start + 1
    if (lines > MAX_LINES) found.push({ line: p.start, rule: `${lines} lines (max ${MAX_LINES})`, flat })
    const braces = p.jsx ? 2 : 0
    const wide = kept.map((l) => l.trim()).find((l) => l.length + braces > MAX_WIDTH && !/https?:\/\//.test(l))
    if (wide) found.push({ line: p.start, rule: `${wide.length + braces} chars (max ${MAX_WIDTH})`, flat })
  }
  return found
}

const args = process.argv.slice(2)
const sources = []
if (args[0] === '--files') {
  for (const file of args.slice(1)) sources.push({ where: file, path: file, content: readFileSync(file, 'utf8') })
} else {
  const seen = new Set()
  for (const f of readdirSync(DATA_DIR).sort()) {
    if (!f.endsWith('.json') || f.startsWith('_')) continue
    let item
    try { item = JSON.parse(readFileSync(`${DATA_DIR}/${f}`, 'utf8')) } catch (e) {
      console.error(`✗ ${DATA_DIR}/${f} is not valid JSON: ${e.message}`)
      process.exit(1)
    }
    if (SKIP_ITEM.test(item.name ?? '')) continue
    for (const file of item.files ?? []) {
      if (typeof file.content !== 'string' || !CODE_FILE.test(file.path)) continue
      const hash = createHash('sha1').update(file.content).digest('hex')
      if (seen.has(hash)) continue
      seen.add(hash)
      sources.push({ where: `${item.name}: ${file.path}`, path: file.path, content: file.content })
    }
  }
}

if (!sources.length) {
  console.error(`✗ No code files to check${args[0] === '--files' ? '' : ` in ${DATA_DIR}/; run generate-registry first`}`)
  process.exit(1)
}

let count = 0
for (const s of sources) {
  for (const f of lint(s.content, s.path)) {
    count++
    console.log(`${s.where}:${f.line}  ${f.rule}  ${f.flat}`)
  }
}
console.log(count ? `\n✗ ${count} shipped comment(s) to fix in ${sources.length} files (rules: skills/code-comments.md)` : `✓ Shipped comments clean (${sources.length} files)`)
const { VERCEL_ENV, CI, VERCEL, VERCEL_GIT_COMMIT_SHA } = process.env
// Only local, preview and development builds fail; a rollback always builds.
const reportOnly = VERCEL_ENV === 'production' ||
  (!['preview', 'development'].includes(VERCEL_ENV) && Boolean(CI || VERCEL || VERCEL_GIT_COMMIT_SHA))
if (count && reportOnly) {
  console.log('Reported, not blocking on this build. Local, preflight and preview builds fail on these.')
  process.exit(0)
}
process.exit(count ? 1 : 0)
