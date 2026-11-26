import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateCombat, DEFENSE_BONUS } from './formula.mjs';

test('Warrior vs Warrior on open field (equal stats)', () => {
  const res = calculateCombat(
    { attack: 2, defense: 2, hp: 10, maxHp: 10 },
    { attack: 2, defense: 2, hp: 10, maxHp: 10 }
  );
  assert.equal(res.damageDealt, 5);
  assert.equal(res.retaliationDamage, 5);
  assert.equal(res.defenderHpAfter, 5);
  assert.equal(res.attackerHpAfter, 5);
  assert.equal(res.defenderKilled, false);
});

test('Warrior vs Warrior on forest (1.5x defence bonus)', () => {
  const res = calculateCombat(
    { attack: 2, defense: 2, hp: 10, maxHp: 10 },
    { attack: 2, defense: 2, hp: 10, maxHp: 10, defenseBonus: DEFENSE_BONUS.TERRAIN }
  );
  assert.equal(res.damageDealt, 4);
  assert.equal(res.retaliationDamage, 5);
});

test('Killing blow prevents retaliation', () => {
  const res = calculateCombat(
    { attack: 3.5, defense: 1, hp: 10, maxHp: 10 }, // Knight
    { attack: 2, defense: 1, hp: 10, maxHp: 10 }    // Archer / Rider
  );
  assert.equal(res.defenderKilled, true);
  assert.equal(res.retaliationDamage, 0);
  assert.equal(res.attackerHpAfter, 10);
});

test('Poisoned defender (0.8x) takes increased damage', () => {
  const res = calculateCombat(
    { attack: 2, defense: 2, hp: 10, maxHp: 10 },
    { attack: 1, defense: 3, hp: 15, maxHp: 15, defenseBonus: DEFENSE_BONUS.POISONED }
  );
  assert.equal(res.damageDealt, 4);
});

test('v116 splash damage floors half of primary damage vs v115 rounding', () => {
  const v116 = calculateCombat(
    { attack: 2, defense: 2, hp: 10, maxHp: 10 },
    { attack: 2, defense: 2, hp: 10, maxHp: 10 },
    { ruleset: 'v116' }
  );
  const v115 = calculateCombat(
    { attack: 2, defense: 2, hp: 10, maxHp: 10 },
    { attack: 2, defense: 2, hp: 10, maxHp: 10 },
    { ruleset: 'v115' }
  );
  assert.equal(v116.damageDealt, 5);
  assert.equal(v116.splashDamage, 2);
  assert.equal(v115.splashDamage, 3);
});
