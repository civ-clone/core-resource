"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deposits = exports.DepositRegistry = exports.Deposit = void 0;
const DataObject_1 = require("@civ-clone/core-data-object/DataObject");
const EntityRegistry_1 = require("@civ-clone/core-registry/EntityRegistry");
const Extension_1 = require("@civ-clone/core-game/Extension");
/**
 * An amount of a resource in the ground on a tile. It is the tile's, not its terrain's, so it stays as the terrain
 *  changes, and it changes nothing of what the tile yields.
 */
class Deposit extends DataObject_1.DataObject {
    constructor(tile, ResourceType, amount) {
        super();
        this._amount = amount;
        this._resource = ResourceType;
        this._tile = tile;
        this.addKey('amount', 'resource', 'tile');
    }
    amount() {
        return this._amount;
    }
    resource() {
        return this._resource;
    }
    tile() {
        return this._tile;
    }
}
exports.Deposit = Deposit;
/** Every deposit in a world, by its tile and by its resource. A tile has one at most. */
class DepositRegistry extends EntityRegistry_1.EntityRegistry {
    constructor() {
        super(Deposit);
        this._byResource = this.index((deposit) => deposit.resource());
        this._byTile = this.index((deposit) => deposit.tile());
    }
    getByResource(ResourceType) {
        return this._byResource.get(ResourceType);
    }
    getByTile(tile) {
        var _a;
        return (_a = this._byTile.get(tile)[0]) !== null && _a !== void 0 ? _a : null;
    }
    register(...deposits) {
        deposits.forEach((deposit) => {
            if (this.includes(deposit)) {
                return;
            }
            if (this.getByTile(deposit.tile()) !== null) {
                throw new TypeError(`Tile ${deposit.tile().x()}, ${deposit
                    .tile()
                    .y()} has a deposit already.`);
            }
            super.register(deposit);
        });
    }
}
exports.DepositRegistry = DepositRegistry;
/** A world's deposits, saved with the game. */
exports.deposits = (0, Extension_1.defineExtension)('core-resource:deposits', {
    create: () => new DepositRegistry(),
    disposition: 'state',
});
exports.default = Deposit;
//# sourceMappingURL=Deposit.js.map