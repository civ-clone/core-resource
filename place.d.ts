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
  /** No two deposits of it are nearer than this, and nowhere that suits is this far from one. */
  spacing: number;
  /** The least and the most one has. */
  amount: [least: number, most: number];
}
/**
 * Puts deposits in `world`, each source in turn: first where a special is that resource, then on any tile that suits
 *  and has no special of its own (nor a natural wonder, which is one too), until nowhere is left `spacing` from the rest. So wherever a player starts, what suits
 *  the land round them is within reach.
 */
export declare const placeDeposits: (
  game: Game,
  world: World,
  sources: DepositSource[],
  random: () => number
) => void;
export default placeDeposits;
