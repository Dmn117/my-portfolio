import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import ts from 'typescript';

const source = await readFile(new URL('../src/lib/dinosaurs/behavior.ts', import.meta.url), 'utf8');
const behaviorModule = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext } });
const { createDinosaurBehavior } = await import(`data:text/javascript;base64,${Buffer.from(behaviorModule.outputText).toString('base64')}`);
const config = { idleInterval: 2, agitationThreshold: 3, recoverySeconds: 6, cursorRadius: 105 };
const quiet = { nearFront: false, travel: 0 };
const advance = (behavior, seconds, stimulus = quiet) => {
  const states = [];
  for (let i = 0; i < Math.ceil(seconds * 30); i++) states.push(behavior.step(1 / 30, stimulus).state);
  return states;
};

test('idle cycle includes head exploration, a roar and a bounded walking interval', () => {
  const states = new Set(advance(createDinosaurBehavior(config), 24));
  for (const state of ['idle', 'looking', 'roaring', 'walking']) assert.ok(states.has(state), state);
  assert.equal(states.has('attacking'), false);
});

test('a stationary pointer is watched without provoking an attack', () => {
  const behavior = createDinosaurBehavior(config);
  const states = advance(behavior, 30, { nearFront: true, travel: 0 });
  assert.ok(states.includes('looking'));
  assert.equal(states.includes('alert'), false);
  assert.equal(states.includes('attacking'), false);
});

test('repeated front passes escalate through alert and attack, then enforce recovery', () => {
  const behavior = createDinosaurBehavior(config);
  const stimulus = { nearFront: true, travel: 65 };
  const states = advance(behavior, 0.7, stimulus);
  assert.ok(states.includes('alert'));
  assert.ok(states.includes('attacking'));
  const next = advance(behavior, 1.3, stimulus);
  assert.ok(next.includes('recovering'));
  assert.ok(advance(behavior, 3, stimulus).every(state => state === 'recovering'));
  assert.ok(advance(behavior, 5).includes('idle'));
});

test('distant movement cannot provoke it and irritation decays after leaving', () => {
  const behavior = createDinosaurBehavior(config);
  assert.equal(advance(behavior, 10, { nearFront: false, travel: 100 }).includes('attacking'), false);
  const warning = advance(behavior, 0.14, { nearFront: true, travel: 65 });
  assert.ok(warning.includes('alert'));
  const states = advance(behavior, 8);
  assert.equal(states.includes('attacking'), false);
  assert.equal(behavior.step(0, quiet).agitation, 0);
  behavior.reset();
  assert.equal(behavior.step(0, quiet).state, 'idle');
});

test('a roaming instance walks until it arrives, turns at the edges and rests after the lap', () => {
  const behavior = createDinosaurBehavior({ ...config, idleInterval: 3, walkSeconds: 2 }, true);
  assert.ok(advance(behavior, 3.2).includes('walking'));
  // No timer cuts a crossing short.
  assert.ok(advance(behavior, 20).every(state => state === 'walking'));
  behavior.arrive(false);
  const turn = advance(behavior, 1.2);
  assert.equal(turn[0], 'idle');
  assert.equal(turn.at(-1), 'walking');
  assert.ok(!turn.includes('looking') && !turn.includes('roaring'));
  behavior.arrive(true);
  const rest = advance(behavior, 2);
  assert.ok(rest.every(state => state === 'idle'), 'after the lap it rests before the next routine');
  assert.ok(advance(behavior, 1.5).includes('looking'));
});
