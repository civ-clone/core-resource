import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { EntityRegistry } from '@civ-clone/core-registry/EntityRegistry';
import Resource from './Resource';
import Tile from '@civ-clone/core-world/Tile';
import { defineExtension } from '@civ-clone/core-game/Extension';

/**
 * An amount of a resource in the ground on a tile. It is the tile's, not its terrain's, so it stays as the terrain
 *  changes, and it changes nothing of what the tile yields.
 */
export class Deposit extends DataObject {
  private _amount: number;
  private _resource: typeof Resource;
  private _tile: Tile;

  constructor(tile: Tile, ResourceType: typeof Resource, amount: number) {
    super();

    this._amount = amount;
    this._resource = ResourceType;
    this._tile = tile;

    this.addKey('amount', 'resource', 'tile');
  }

  amount(): number {
    return this._amount;
  }

  resource(): typeof Resource {
    return this._resource;
  }

  tile(): Tile {
    return this._tile;
  }
}

/** Every deposit in a world, by its tile and by its resource. A tile has one at most. */
export class DepositRegistry extends EntityRegistry<Deposit> {
  private _byResource = this.index((deposit: Deposit) => deposit.resource());
  private _byTile = this.index((deposit: Deposit) => deposit.tile());

  constructor() {
    super(Deposit);
  }

  getByResource(ResourceType: typeof Resource): Deposit[] {
    return this._byResource.get(ResourceType);
  }

  getByTile(tile: Tile): Deposit | null {
    return this._byTile.get(tile)[0] ?? null;
  }

  register(...deposits: Deposit[]): void {
    deposits.forEach((deposit) => {
      if (this.includes(deposit)) {
        return;
      }

      if (this.getByTile(deposit.tile()) !== null) {
        throw new TypeError(
          `Tile ${deposit.tile().x()}, ${deposit
            .tile()
            .y()} has a deposit already.`
        );
      }

      super.register(deposit);
    });
  }
}

/** A world's deposits, saved with the game. */
export const deposits = defineExtension('core-resource:deposits', {
  create: () => new DepositRegistry(),
  disposition: 'state',
});

export default Deposit;
