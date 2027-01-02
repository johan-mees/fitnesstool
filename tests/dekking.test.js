// Bewaakt dat elk scenario en elke eis uit specs/5-eisen-samenstellen.md in de titel van een test staat.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const lees = (f) => readFileSync(new URL(f, import.meta.url), 'utf8');
test('elk scenario heeft een test', () => {
  const scenarios = [...lees('../specs/5-eisen-samenstellen.md').matchAll(/^\| ([A-GXOS]\d+) \| /gm)].map((m) => m[1]);
  const titels = readdirSync(new URL('.', import.meta.url)).filter((f) => f.includes('.test.')).flatMap((f) => [...lees(f).matchAll(/^test\('((?:[^'\\]|\\.)*)'/gm)].map((m) => m[1])).join('\n')
    + '\n' + lees('./programma2.test.cjs').match(/t\.zonderInternet = true; \/\/ G6/)?.[0];
  const gedekt = new Set([...titels.matchAll(/\b([A-GXOS]\d+)\b/g)].map((m) => m[1]));
  for (const [, l, a, b] of titels.matchAll(/\b([A-GXOS])(\d+) tot [A-GXOS](\d+)\b/g)) for (let i = +a; i <= +b; i++) gedekt.add(l + i);
  assert.equal(scenarios.length, 98);
  assert.deepEqual(scenarios.filter((s) => !gedekt.has(s)), []);
});
test('elk scenario van voortgang (P) heeft een test', () => {
  const scenarios = [...lees('../specs/7-eisen-voortgang.md').matchAll(/^\| (P\d+) \| /gm)].map((m) => m[1]);
  const titels = ['./voortgang2.test.cjs', './regels.test.js'].flatMap((f) => [...lees(f).matchAll(/^test\('((?:[^'\\]|\\.)*)'/gm)].map((m) => m[1])).join('\n');
  assert.equal(scenarios.length, 16);
  assert.deepEqual(scenarios.filter((s) => !new RegExp(`\\b${s}\\b`).test(titels)), []);
});
test('elk scenario van uitvoering (U) heeft een test', () => {
  const scenarios = [...lees('../specs/8-eisen-uitvoering.md').matchAll(/^\| (U\d+) \| /gm)].map((m) => m[1]);
  const titels = ['./uitvoering.test.cjs', './gewicht.test.js', './backup.test.js'].flatMap((f) => [...lees(f).matchAll(/^test\('((?:[^'\\]|\\.)*)'/gm)].map((m) => m[1])).join('\n');
  assert.equal(scenarios.length, 16);
  assert.deepEqual(scenarios.filter((s) => !new RegExp(`\\b${s}\\b`).test(titels)), []);
});
test('elk scenario van tussendoor (H) heeft een test', () => {
  const scenarios = [...lees('../specs/9-eisen-tussendoor.md').matchAll(/^\| (H\d+) \| /gm)].map((m) => m[1]);
  const titels = [...lees('./tussendoor.test.cjs').matchAll(/^test\('((?:[^'\\]|\\.)*)'/gm)].map((m) => m[1]).join('\n');
  assert.equal(scenarios.length, 15);
  assert.deepEqual(scenarios.filter((s) => !new RegExp(`\\b${s}\\b`).test(titels)), []);
});
test('elk scenario van opslag (R) heeft een test', () => {
  const scenarios = [...lees('../specs/10-eisen-opslag.md').matchAll(/^\| (R\d+) \| /gm)].map((m) => m[1]);
  const titels = [...lees('./opslag2.test.cjs').matchAll(/^test\('((?:[^'\\]|\\.)*)'/gm)].map((m) => m[1]).join('\n');
  assert.equal(scenarios.length, 14);
  assert.deepEqual(scenarios.filter((s) => !new RegExp(`\\b${s}\\b`).test(titels)), []);
});
test('elk scenario van gewicht kiezen (K) heeft een test', () => {
  const scenarios = [...lees('../specs/11-eisen-gewicht.md').matchAll(/^\| (K\d+) \| /gm)].map((m) => m[1]);
  const titels = ['./volgende.test.cjs', './gewicht.test.js', './backup.test.js'].flatMap((f) => [...lees(f).matchAll(/^test\('((?:[^'\\]|\\.)*)'/gm)].map((m) => m[1])).join('\n');
  assert.equal(scenarios.length, 15);
  assert.deepEqual(scenarios.filter((s) => !new RegExp(`\\b${s}\\b`).test(titels)), []);
});
