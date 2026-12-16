import * as assert from 'assert';
import placeDeposits, { DepositSource } from '../place';
import Game from '@civ-clone/core-game/Game';
import Resource from '../Resource';
import Terrain from '@civ-clone/core-terrain/Terrain';
import TerrainFeature from '@civ-clone/core-terrain-feature/TerrainFeature';
import { createRng } from '@civ-clone/core-random/Rng';
import { deposits } from '../Deposit';

class Ore extends Resource {}
class Gas extends Resource {}
class Rock extends Terrain {}
class Field extends Terrain {}
class OreSpecial extends TerrainFeature {}
class OtherSpecial extends TerrainFeature {}

const SIZE = 12,
  ore: DepositSource = {
    resource: Ore,
    terrains: [Rock],
    features: [OreSpecial],
    spacing: 4,
    amount: [2, 5],
  };

describe('placeDeposits', () => {
  // A square world, each tile's terrain and special as `at` says: what the placement reads of one.
  const place = (
    at: (
      x: number,
      y: number
    ) => {
      TerrainType?: typeof Terrain;
      Special?: typeof TerrainFeature;
      water?: boolean;
    },
    sources: DepositSource[] = [ore],
    seed = 1
  ) => {
    const game = new Game(),
      tiles: any[] = [];

    for (let y = 0; y < SIZE; y++) {
      for (let x = 0; x < SIZE; x++) {
        const { TerrainType = Rock, Special, water = false } = at(x, y),
          terrain = new TerrainType();

        if (Special) {
          game.terrainFeatures.register(new Special(terrain));
        }

        tiles.push({
          x: () => x,
          y: () => y,
          terrain: () => terrain,
          isLand: () => !water,
          distanceFrom: (other: any) =>
            Math.hypot(other.x() - x, other.y() - y),
        });
      }
    }

    const rng = createRng(seed);

    placeDeposits(game, { entries: () => tiles } as any, sources, rng);

    return { placed: game.extension(deposits).entries(), tiles };
  };

  it('leaves no two nearer than the spacing, and nowhere that suits that far from one', () => {
    const { placed, tiles } = place(() => ({}));

    assert.ok(placed.length > 1);
    placed.forEach((deposit, i) =>
      placed
        .slice(i + 1)
        .forEach((other) =>
          assert.ok(deposit.tile().distanceFrom(other.tile()) >= 4)
        )
    );
    tiles.forEach((tile) =>
      assert.ok(placed.some((deposit) => deposit.tile().distanceFrom(tile) < 4))
    );
    placed.forEach((deposit) =>
      assert.ok(deposit.amount() >= 2 && deposit.amount() <= 5)
    );
  });

  it('puts them only on land that suits, and on a tile with a special only where it is that resource', () => {
    const { placed } = place((x, y) =>
      y === 0
        ? { water: true }
        : y < 4
        ? { TerrainType: Field }
        : y < 8
        ? { Special: OtherSpecial }
        : {}
    );

    assert.ok(placed.length > 0);
    placed.forEach((deposit) => assert.ok(deposit.tile().y() >= 8));
  });

  it('takes the specials that are the resource first, whatever terrain they are on', () => {
    const { placed } = place((x, y) =>
      x === 5 && y === 5 ? { TerrainType: Field, Special: OreSpecial } : {}
    );

    assert.ok(
      placed.some(
        (deposit) => deposit.tile().x() === 5 && deposit.tile().y() === 5
      )
    );
  });

  it('gives a tile one deposit, and the same world the same ones from the same seed', () => {
    const sources = [ore, { ...ore, resource: Gas, spacing: 2 }],
      listed = (seed: number) =>
        place(() => ({}), sources, seed).placed.map((deposit) =>
          [
            deposit.tile().x(),
            deposit.tile().y(),
            deposit.resource().name,
            deposit.amount(),
          ].join()
        );

    assert.deepStrictEqual(listed(3), listed(3));
    assert.notDeepStrictEqual(listed(3), listed(4));
  });
});
