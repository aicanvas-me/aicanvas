#!/usr/bin/env node
// Comment lint over exactly what a buyer installs: every code file inside the
// registry items in registry-data/ (free, premium, design systems, templates).
// Shipped code carries almost no comments (skills/code-comments.md); this fails
// the build on the kinds that must never reach a buyer.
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

const RULES = [
  ['internal file', /(?<![\w.])[\w-]{3,}\.md\b(?![.\w(\[])|\bfoundations\/|\bdesign-systems\/|\b_tools\/|\b_skills\/|\bsupervisor\/|aicanvas-premium|aicanvas-devtools|\bCLAUDE\b/],
  ['internal note', /\bthe brain\b|\bbrain's\b|\bponytail\b|\bTODO\b|\bFIXME\b|\bHACK\b|\bXXX\b/i],
  ['who decided', /\bhis (call|words?|ruling|correction|report|ask)\b|\bhe (ruled|wanted|asked|said)\b|\bmaintainer\b|\bper him\b|\bRULED\b|\bruling\b|\bowner'?s\b/i],
  ['history', /\b20\d\d-[01]\d-[0-3]\d\b|\bwas changed\b|\bwe (changed|moved|switched|removed)\b/i],
  ['banner', /^\s*(\/\/|\/?\*+)\s*[=\-─━#*]{6,}/m],
]
// Kept whole: legal notices, the design checker's allow lines, setup lines.
const EXEMPT = /\blicen[cs]e\b|\bcopyright\b|\bMIT\b|\bproprietary\b|third[- ]party|\bSPDX\b|^\s*\/[/*]\s*andromeda-allow\b|^\s*\/\/\s*(npm install|font:|font-pkg:)|eslint-|@ts-|prettier-ignore|webpackChunkName/i
const KEEP_DOC = /@typedef|@property|@param|@returns?|@deprecated|@example/

function commentsOf(src, name) {
  const kind = /\.tsx$|\.jsx$/.test(name) ? ts.ScriptKind.TSX : ts.ScriptKind.TS
  const sf = ts.createSourceFile(name, src, ts.ScriptTarget.Latest, false, kind)
  const found = new Map()
  const propDocs = new Set()
  const visit = (node) => {
    for (const r of ts.getLeadingCommentRanges(src, node.pos) ?? []) {
      found.set(r.pos, r)
      if (ts.isPropertySignature(node) || ts.isPropertyDeclaration(node) || ts.isPropertyAssignment(node)) propDocs.add(r.pos)
    }
    for (const r of ts.getTrailingCommentRanges(src, node.end) ?? []) found.set(r.pos, r)
    for (const child of node.getChildren(sf)) visit(child)
  }
  visit(sf)
  const line = (pos) => sf.getLineAndCharacterOfPosition(pos).line + 1
  return [...found.values()]
    .sort((a, b) => a.pos - b.pos)
    .map((r) => ({ text: src.slice(r.pos, r.end), start: line(r.pos), end: line(r.end), line: r.kind === ts.SyntaxKind.SingleLineCommentTrivia, propDoc: propDocs.has(r.pos) }))
}

// Consecutive // lines read as one comment, so a run is judged as a whole. An
// andromeda-allow line always opens its own run.
function paragraphs(comments) {
  const out = []
  for (const c of comments) {
    const prev = out.at(-1)
    const opensAllow = /^\/\/\s*andromeda-allow\b/.test(c.text)
    if (c.line && prev?.line && prev.end === c.start - 1 && !opensAllow) { prev.text += '\n' + c.text; prev.end = c.end }
    else out.push({ ...c })
  }
  return out
}

function lint(src, name) {
  const found = []
  for (const p of paragraphs(commentsOf(src, name))) {
    if (EXEMPT.test(p.text)) continue
    const flat = p.text.replace(/\s+/g, ' ').slice(0, 100)
    for (const [rule, re] of RULES) if (re.test(p.text)) found.push({ line: p.start, rule, flat })
    const doc = p.text.startsWith('/**')
    const lines = p.end - p.start + 1
    if (lines > MAX_LINES && !(doc && (KEEP_DOC.test(p.text) || p.propDoc))) found.push({ line: p.start, rule: `${lines} lines (max ${MAX_LINES})`, flat })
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
    try { item = JSON.parse(readFileSync(`${DATA_DIR}/${f}`, 'utf8')) } catch { continue }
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

let count = 0
for (const s of sources) {
  for (const f of lint(s.content, s.path)) {
    count++
    console.log(`${s.where}:${f.line}  ${f.rule}  ${f.flat}`)
  }
}
console.log(count ? `\n✗ ${count} shipped comment(s) to fix in ${sources.length} files (rules: skills/code-comments.md)` : `✓ Shipped comments clean (${sources.length} files)`)
process.exit(count ? 1 : 0)
