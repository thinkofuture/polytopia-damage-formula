# Polytopia Damage Formula Reference (v2.17.2)

A concise, tested reference implementation and rule summary for deterministic combat damage in **The Battle of Polytopia** (verified against store build **2.17.2 / ruleset v116**, with legacy **v115 / 2.15.0** splash rounding notes).

> **Interactive multi-unit tool:** Try the live **[Polytopia Damage Calculator & Battle Planner](https://poly.bylab.app/)** to simulate up to 11 attackers, multi-target splash/stomp/explode sequences, and automatic optimal attack order.

---

## Core Combat Formula

Combat in *The Battle of Polytopia* has **no randomness**. Every engagement is determined by each unit's stats, current HP ratio, and defence multiplier:

```text
attackForce  = attacker.attack  * (attacker.hp / attacker.maxHp)
defenseForce = defender.defense * (defender.hp / defender.maxHp) * defenseBonus
totalDamage  = attackForce + defenseForce

attackResult      = Math.round((attackForce  / totalDamage) * attacker.attack  * 4.5)
retaliationDamage = Math.round((defenseForce / totalDamage) * defender.defense * 4.5)
```

Key rules:
- **Retaliation happens only if the defender survives** (`defender.hp - attackResult > 0`), is in range, is not frozen, and the attack is not unretaliable (e.g. surprise/splash-only).
- **Order matters:** Because `defenseForce` scales linearly with `defender.hp / defender.maxHp`, weakening a defender first increases subsequent damage dealt by later attackers — and a killing blow prevents retaliation completely.
- **Splash rounding (v116 / 2.17.2 vs v115 / 2.15.0):** Secondary splash damage uses `Math.floor(attackResult / 2)` in **v116 (2.17.2)**, compared to `Math.round(attackResult / 2)` in legacy **v115 (2.15.0)**.

---

## Defence Bonus Multipliers

| Condition | Multiplier | Notes |
| :--- | :---: | :--- |
| **Poisoned** | `0.8x` | Overrides terrain and wall defence bonuses |
| **Standard (no bonus)** | `1.0x` | Open field, water, or unit without Fortify |
| **Terrain / Fortify** | `1.5x` | Forest (Archery), Mountain (Climbing), Water (Aquatism), or City with Fortify |
| **City Wall** | `4.0x` | Unit with Fortify inside a walled city |

---

## Usage & Tests

Zero dependencies (Node.js 18+):

```bash
node --test
```

```js
import { calculateCombat, DEFENSE_BONUS } from './formula.mjs';

// Full-HP Warrior (2/2, 10 HP) attacking a full-HP Warrior on a Forest (1.5x)
const result = calculateCombat(
  { attack: 2, defense: 2, hp: 10, maxHp: 10 },
  { attack: 2, defense: 2, hp: 10, maxHp: 10, defenseBonus: DEFENSE_BONUS.TERRAIN }
);
console.log(result);
// { damageDealt: 4, retaliationDamage: 5, defenderHpAfter: 6, attackerHpAfter: 5, defenderKilled: false }
```

---

## Guides & Full Battle Planner

For worked examples, multi-unit sequencing, and special tribe mechanics (Cymanti, Polaris, Aquarion, Elyrion):

- **Interactive Calculator & Optimal Order Planner:** https://poly.bylab.app/
- **How Polytopia Damage Is Calculated:** https://poly.bylab.app/guide/how-polytopia-damage-is-calculated
- **Defence Bonuses (Terrain, City Walls, Poison):** https://poly.bylab.app/guide/polytopia-defence-bonuses-terrain-city-walls-poison
- **Why Attack Order Matters in Polytopia:** https://poly.bylab.app/guide/why-attack-order-matters-in-polytopia

## License

MIT
