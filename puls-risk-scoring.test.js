const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const pulsRiskScoring = require('./puls-risk-scoring');

// Hent rigtige rækker fra repoets puls-data.json, så riskModel.derivePulsFields får gyldigt input.
const real = JSON.parse(fs.readFileSync(path.join(__dirname, 'puls-data.json'), 'utf8'));
const mkFile = (dir, n) => fs.writeFileSync(
  path.join(dir, 'puls-data.json'),
  JSON.stringify({ a: real.a, w: real.w, d: real.d.slice(0, n) }),
);

test('resetPulsPointsCache: næste load læser den nye puls-data.json', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'puls-'));
  mkFile(dir, 5);
  assert.strictEqual(pulsRiskScoring.loadPulsPointsFull(dir).length, 5);
  mkFile(dir, 8);
  assert.strictEqual(pulsRiskScoring.loadPulsPointsFull(dir).length, 5, 'memoiseret — uændret uden reset');
  pulsRiskScoring.resetPulsPointsCache(dir);
  assert.strictEqual(pulsRiskScoring.loadPulsPointsFull(dir).length, 8, 'efter reset: nye rækker');
});

test('resetPulsPointsCache uden argument rydder alle mapper', () => {
  const d1 = fs.mkdtempSync(path.join(os.tmpdir(), 'puls-'));
  const d2 = fs.mkdtempSync(path.join(os.tmpdir(), 'puls-'));
  mkFile(d1, 3); mkFile(d2, 4);
  pulsRiskScoring.loadPulsPointsFull(d1); pulsRiskScoring.loadPulsPointsFull(d2);
  mkFile(d1, 6); mkFile(d2, 7);
  pulsRiskScoring.resetPulsPointsCache();
  assert.strictEqual(pulsRiskScoring.loadPulsPointsFull(d1).length, 6);
  assert.strictEqual(pulsRiskScoring.loadPulsPointsFull(d2).length, 7);
});
