import Deposit, { deposits } from './Deposit';
import Game from '@civ-clone/core-game/Game';
import Resource from './Resource';
import Terrain from '@civ-clone/core-terrain/Terrain';
import TerrainFeature from '@civ-clone/core-terrain-feature/TerrainFeature';
import Tile from '@civ-clone/core-world/Tile';
import World from '@civ-clone/core-world/World';
import isResource from '@civ-clone/base-terrain-feature/lib/isResource';

/** Where a resource is found, and how much of it. */
export interface DepositSource {
  resource: typeof Resource;
  /** The terrains one can be put on. */
  terrains: (typeof Terrain)[];
  /** The specials that are this resource: one is a deposit of it where it stands. */
  features: (typeof TerrainFeature)[];
  /** No two deposits of it are nearer than this, and nowhere that suits is this far from one. */
  spacing: number;
  /** The least and the most one has. */
  amount: [least: number, most: number];
}

const shuffled = <T>(items: T[], random: () => number): T[] => {
  const result = [...items];

  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));

    [result[i], result[j]] = [result[j], result[i]];
  }

  return result;
};

/**
 * Puts deposits in `world`, each source in turn: first where a special is that resource, then on any tile that suits
 *  and has no special of its own (nor a natural wonder, which is one too), until nowhere is left `spacing` from the rest. So wherever a player starts, what suits
 *  the land round them is within reach.
 */
export const placeDeposits = (
  game: Game,
  world: World,
  sources: DepositSource[],
  random: () => number
): void => {
  const registry = game.extension(deposits),
    tiles = world.entries().filter((tile: Tile): boolean => tile.isLand());

  sources.forEach(({ resource, terrains, features, spacing, amount }): void => {
    const placed: Tile[] = [],
      [least, most] = amount,
      specialsOn = (tile: Tile): TerrainFeature[] =>
        game.terrainFeatures.getByTerrain(tile.terrain()).filter(isResource),
      matching = tiles.filter((tile) =>
        specialsOn(tile).some((special) =>
          features.some((Feature) => special instanceof Feature)
        )
      ),
      suitable = tiles.filter(
        (tile) =>
          terrains.some(
            (TerrainType) => tile.terrain() instanceof TerrainType
          ) && specialsOn(tile).length === 0
      );

    [...shuffled(matching, random), ...shuffled(suitable, random)].forEach(
      (tile): void => {
        if (
          registry.getByTile(tile) !== null ||
          placed.some((other) => other.distanceFrom(tile) < spacing)
        ) {
          return;
        }

        placed.push(tile);
        registry.register(
          new Deposit(
            tile,
            resource,
            least + Math.floor(random() * (most - least + 1))
          )
        );
      }
    );
  });
};

export default placeDeposits;
