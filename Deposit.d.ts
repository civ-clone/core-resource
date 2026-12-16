import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { EntityRegistry } from '@civ-clone/core-registry/EntityRegistry';
import Resource from './Resource';
import Tile from '@civ-clone/core-world/Tile';
/**
 * An amount of a resource in the ground on a tile. It is the tile's, not its terrain's, so it stays as the terrain
 *  changes, and it changes nothing of what the tile yields.
 */
export declare class Deposit extends DataObject {
  private _amount;
  private _resource;
  private _tile;
  constructor(tile: Tile, ResourceType: typeof Resource, amount: number);
  amount(): number;
  resource(): typeof Resource;
  tile(): Tile;
}
/** Every deposit in a world, by its tile and by its resource. A tile has one at most. */
export declare class DepositRegistry extends EntityRegistry<Deposit> {
  private _byResource;
  private _byTile;
  constructor();
  getByResource(ResourceType: typeof Resource): Deposit[];
  getByTile(tile: Tile): Deposit | null;
  register(...deposits: Deposit[]): void;
}
/** A world's deposits, saved with the game. */
export declare const deposits: import('@civ-clone/core-game/Extension').Extension<DepositRegistry>;
export default Deposit;
