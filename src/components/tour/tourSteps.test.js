import test from 'node:test';
import assert from 'node:assert/strict';
import { ADMIN_TOUR_STEPS } from './tourSteps.js';

test('ADMIN_TOUR_STEPS defines complete non-empty modules with unique ids', () => {
  assert.ok(ADMIN_TOUR_STEPS.length >= 10, 'Expected full multi-step admin onboarding curriculum');
  const ids = new Set();
  for (const step of ADMIN_TOUR_STEPS) {
    assert.ok(step.id && typeof step.id === 'string');
    assert.ok(!ids.has(step.id), `Duplicate step id ${step.id}`);
    ids.add(step.id);
    assert.ok(step.title && step.whatItIs);
    assert.ok(Array.isArray(step.howToUse) && step.howToUse.length >= 2);
    assert.ok(step.route?.startsWith('/'));
  }
});
