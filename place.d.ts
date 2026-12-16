import Game from '@civ-clone/core-game/Game';
import Resource from './Resource';
import Terrain from '@civ-clone/core-terrain/Terrain';
import TerrainFeature from '@civ-clone/core-terrain-feature/TerrainFeature';
import World from '@civ-clone/core-world/World';
/** Where a resource is found, and how much of it. */
export interface DepositSource {
  resource: typeof Resource;
  /** The terrains one can be put on. */
  terrains: (typeof Terrain)[];
  /** The specials that are this resource: one is a deposit of it where it stands. */
  features: (typeof TerrainFeature)[];
  /** No two deposits of it are nearer than this. */
  spacing: number;
  /** The least and the most one has. */
  amount: [least: number, most: number];
}
/**
 * Puts deposits in `world`, each source in turn: first where a special is that resource, then on any tile that suits,
 *  until each tile that could have one is nearer than `spacing` to another. So what suits the land round a start is
 *  within reach of it, or nearly: a tile that has another deposit, or a special or natural wonder of its own (Grassland
 *  with a Shield is one), is passed over, as it gives something already.
 */
export declare const placeDeposits: (
  game: Game,
  world: World,
  sources: DepositSource[],
  random: () => number
) => void;
export default placeDeposits;
