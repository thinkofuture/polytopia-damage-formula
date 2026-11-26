/**
 * Reference implementation of The Battle of Polytopia deterministic combat formula.
 * Verified against store build 2.17.2 (ruleset v116).
 * Full multi-unit planner: https://poly.bylab.app/
 */

export const DEFENSE_BONUS = Object.freeze({
  POISONED: 0.8,
  NONE: 1.0,
  TERRAIN: 1.5,
  CITY_WALL: 4.0,
});

/**
 * Calculate single-engagement damage and retaliation.
 *
 * @param {{ attack: number, defense?: number, hp: number, maxHp: number }} attacker
 * @param {{ attack?: number, defense: number, hp: number, maxHp: number, defenseBonus?: number, canRetaliate?: boolean }} defender
 * @param {{ ruleset?: 'v116' | 'v115' }} [options]
 */
export function calculateCombat(attacker, defender, options = {}) {
  const ruleset = options.ruleset ?? 'v116';
  const defenseBonus = defender.defenseBonus ?? DEFENSE_BONUS.NONE;
  const canRetaliate = defender.canRetaliate ?? true;

  const attackForce = attacker.attack * (attacker.hp / attacker.maxHp);
  const defenseForce = defender.defense * (defender.hp / defender.maxHp) * defenseBonus;
  const totalDamage = attackForce + defenseForce;

  const damageDealt =
    totalDamage === 0
      ? 0
      : Math.round((attackForce / totalDamage) * attacker.attack * 4.5);

  const defenderHpAfter = Math.max(0, defender.hp - damageDealt);
  const defenderKilled = defenderHpAfter === 0;

  const retaliationDamage =
    defenderKilled || !canRetaliate || totalDamage === 0
      ? 0
      : Math.round((defenseForce / totalDamage) * defender.defense * 4.5);

  const attackerHpAfter = Math.max(0, attacker.hp - retaliationDamage);

  const splashDamage =
    ruleset === 'v115' ? Math.round(damageDealt / 2) : Math.floor(damageDealt / 2);

  return {
    damageDealt,
    retaliationDamage,
    splashDamage,
    defenderHpAfter,
    attackerHpAfter,
    defenderKilled,
  };
}
