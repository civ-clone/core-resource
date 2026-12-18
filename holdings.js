"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isShort = exports.canSupply = exports.free = exports.used = exports.held = exports.supplied = exports.isUsable = exports.holderOfDeposit = exports.knows = exports.needOf = exports.needsOf = void 0;
const Rules_1 = require("./Rules");
const Deposit_1 = require("./Deposit");
const TileOwner_1 = require("@civ-clone/core-territory/TileOwner");
// Each game's answers of `needsOf`, by type, and the rules they came from: a registry gives the same list until its rules
//  change.
const needs = new WeakMap();
/** What one of `Type` uses, or an empty list for nothing. */
const needsOf = (game, Type) => {
    const rules = game.rules.get(Rules_1.ResourceNeed);
    let known = needs.get(game);
    if (known === undefined || known.rules !== rules) {
        known = { rules, byType: new Map() };
        needs.set(game, known);
    }
    let found = known.byType.get(Type);
    if (found === undefined) {
        found = game.rules.process(Rules_1.ResourceNeed, Type).flat();
        known.byType.set(Type, found);
    }
    return found;
};
exports.needsOf = needsOf;
/** How much of `ResourceType` one of `Type` uses. */
const needOf = (game, Type, ResourceType) => (0, exports.needsOf)(game, Type).reduce((total, [Needed, amount]) => Needed === ResourceType ? total + amount : total, 0);
exports.needOf = needOf;
const knows = (game, player, ResourceType) => game.rules.process(Rules_1.ResourceKnown, player, ResourceType).some(Boolean);
exports.knows = knows;
/** Whether `game` has territory: a plugin that says which tiles each city holds, such as Culture. */
const hasTerritory = (game) => game.extension(TileOwner_1.tileOwners).length > 0;
// The cities whose areas have each deposit's tile in them, nearest first and then first founded, for each game's cities as
//  they were when it was worked out. A city's area never changes, so that lasts until there is another city. Whether
//  one still stands, and whose it is, is asked each time.
const reaching = new WeakMap();
const citiesReaching = (game, deposit) => {
    const cities = game.cities.entries();
    let known = reaching.get(game);
    if (known === undefined ||
        known.cities.length !== cities.length ||
        known.cities.some((city, i) => city !== cities[i])) {
        known = { cities: [...cities], byDeposit: new Map() };
        reaching.set(game, known);
    }
    let found = known.byDeposit.get(deposit);
    if (found === undefined) {
        const tile = deposit.tile();
        // `entries` is in the order the cities were founded, and the sort keeps it for those as near.
        found = cities
            .filter((city) => city.tiles().includes(tile))
            .sort((a, b) => a.tile().distanceFrom(tile) - b.tile().distanceFrom(tile));
        known.byDeposit.set(deposit, found);
    }
    return found;
};
/**
 * Who holds `deposit`: the player whose territory its tile is in. In a game without territory, the player with a city
 *  whose area has the tile in it. Where several cities' areas do, it's the one working the tile, then the nearest, then
 *  the first founded. A city that has been destroyed holds nothing.
 */
const holderOfDeposit = (game, deposit) => {
    var _a, _b, _c;
    if (hasTerritory(game)) {
        return (0, TileOwner_1.holderOf)(deposit.tile());
    }
    const working = (_b = (_a = game.workedTiles.getByTile(deposit.tile())) === null || _a === void 0 ? void 0 : _a.city()) !== null && _b !== void 0 ? _b : null, city = working !== null && !working.destroyed()
        ? working
        : // The registry keeps a destroyed city.
            citiesReaching(game, deposit).find((city) => !city.destroyed());
    return (_c = city === null || city === void 0 ? void 0 : city.player()) !== null && _c !== void 0 ? _c : null;
};
exports.holderOfDeposit = holderOfDeposit;
/** Whether `player`, who holds `deposit`, gets what it has (`DepositUsable`). */
const isUsable = (game, player, deposit) => game.rules
    .process(Rules_1.DepositUsable, deposit, player)
    .every((usable) => usable);
exports.isUsable = isUsable;
/**
 * How much of `ResourceType` the deposits `player` holds and can use have, all told: nothing until they know it. What
 *  they lend or borrow isn't counted.
 */
const supplied = (game, player, ResourceType) => (0, exports.knows)(game, player, ResourceType)
    ? game
        .extension(Deposit_1.deposits)
        .getByResource(ResourceType)
        .filter((deposit) => (0, exports.holderOfDeposit)(game, deposit) === player &&
        (0, exports.isUsable)(game, player, deposit))
        .reduce((total, deposit) => total + deposit.amount(), 0)
    : 0;
exports.supplied = supplied;
/**
 * How much of `ResourceType` `player` has for their own use: what their deposits supply, less what they lend, and with
 *  what they borrow (`ResourceLent`). Below 0 where they lend more than they have left.
 */
const held = (game, player, ResourceType) => game.rules
    .process(Rules_1.ResourceLent, player, ResourceType)
    .reduce((total, lent) => total + lent, (0, exports.supplied)(game, player, ResourceType));
exports.held = held;
/** How much of `ResourceType` `player`'s units and city improvements use. */
const used = (game, player, ResourceType) => [
    ...game.units.getByPlayer(player),
    ...game.cities
        .getByPlayer(player)
        .flatMap((city) => game.cityImprovements.getByCity(city)),
].reduce((total, thing) => total + (0, exports.needOf)(game, thing.constructor, ResourceType), 0);
exports.used = used;
/** What `player` has left of `ResourceType`: below 0 where they are short. */
const free = (game, player, ResourceType) => (0, exports.held)(game, player, ResourceType) - (0, exports.used)(game, player, ResourceType);
exports.free = free;
/** Whether `player` has enough left of everything one more of `Type` uses. */
const canSupply = (game, player, Type) => (0, exports.needsOf)(game, Type).every(([ResourceType, amount]) => (0, exports.free)(game, player, ResourceType) >= amount);
exports.canSupply = canSupply;
/** Whether `player` is short of anything one of `Type` uses. */
const isShort = (game, player, Type) => (0, exports.needsOf)(game, Type).some(([ResourceType]) => (0, exports.free)(game, player, ResourceType) < 0);
exports.isShort = isShort;
//# sourceMappingURL=holdings.js.map