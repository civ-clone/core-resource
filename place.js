"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.placeDeposits = void 0;
const Deposit_1 = require("./Deposit");
const isResource_1 = require("@civ-clone/base-terrain-feature/lib/isResource");
const shuffled = (items, random) => {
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
const placeDeposits = (game, world, sources, random) => {
    const registry = game.extension(Deposit_1.deposits), tiles = world.entries().filter((tile) => tile.isLand());
    sources.forEach(({ resource, terrains, features, spacing, amount }) => {
        const placed = [], [least, most] = amount, specialsOn = (tile) => game.terrainFeatures.getByTerrain(tile.terrain()).filter(isResource_1.default), matching = tiles.filter((tile) => specialsOn(tile).some((special) => features.some((Feature) => special instanceof Feature))), suitable = tiles.filter((tile) => terrains.some((TerrainType) => tile.terrain() instanceof TerrainType) && specialsOn(tile).length === 0);
        [...shuffled(matching, random), ...shuffled(suitable, random)].forEach((tile) => {
            if (registry.getByTile(tile) !== null ||
                placed.some((other) => other.distanceFrom(tile) < spacing)) {
                return;
            }
            placed.push(tile);
            registry.register(new Deposit_1.default(tile, resource, least + Math.floor(random() * (most - least + 1))));
        });
    });
};
exports.placeDeposits = placeDeposits;
exports.default = exports.placeDeposits;
//# sourceMappingURL=place.js.map