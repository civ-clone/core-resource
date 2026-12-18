import {
  DepositUsable,
  Need,
  ResourceKnown,
  ResourceLent,
  ResourceNeed,
} from './Rules';
import City from '@civ-clone/core-city/City';
import Deposit, { deposits } from './Deposit';
import Game from '@civ-clone/core-game/Game';
import { IConstructor } from '@civ-clone/core-registry/Registry';
import Player from '@civ-clone/core-player/Player';
import Resource from './Resource';
import { holderOf, tileOwners } from '@civ-clone/core-territory/TileOwner';

// Each game's answers of `needsOf`, by type, and the rules they came from: a registry gives the same list until its rules
//  change.
const needs = new WeakMap<
  Game,
  { rules: ResourceNeed[]; byType: Map<unknown, Need[]> }
>();

/** What one of `Type` uses, or an empty list for nothing. */
export const needsOf = (game: Game, Type: IConstructor): Need[] => {
  const rules = game.rules.get(ResourceNeed) as ResourceNeed[];
  let known = needs.get(game);

  if (known === undefined || known.rules !== rules) {
    known = { rules, byType: new Map() };
    needs.set(game, known);
  }

  let found = known.byType.get(Type);

  if (found === undefined) {
    found = game.rules.process(ResourceNeed, Type).flat();
    known.byType.set(Type, found);
  }

  return found;
};

/** How much of `ResourceType` one of `Type` uses. */
export const needOf = (
  game: Game,
  Type: IConstructor,
  ResourceType: typeof Resource
): number =>
  needsOf(game, Type).reduce(
    (total, [Needed, amount]) =>
      Needed === ResourceType ? total + amount : total,
    0
  );

export const knows = (
  game: Game,
  player: Player,
  ResourceType: typeof Resource
): boolean =>
  game.rules.process(ResourceKnown, player, ResourceType).some(Boolean);

/** Whether `game` has territory: a plugin that says which tiles each city holds, such as Culture. */
const hasTerritory = (game: Game): boolean =>
  game.extension(tileOwners).length > 0;

// The cities whose areas have each deposit's tile in them, nearest first and then first founded, for each game's cities as
//  they were when it was worked out. A city's area never changes, so that lasts until there is another city. Whether
//  one still stands, and whose it is, is asked each time.
const reaching = new WeakMap<
  Game,
  { cities: City[]; byDeposit: Map<Deposit, City[]> }
>();

const citiesReaching = (game: Game, deposit: Deposit): City[] => {
  const cities = game.cities.entries();
  let known = reaching.get(game);

  if (
    known === undefined ||
    known.cities.length !== cities.length ||
    known.cities.some((city, i) => city !== cities[i])
  ) {
    known = { cities: [...cities], byDeposit: new Map() };
    reaching.set(game, known);
  }

  let found = known.byDeposit.get(deposit);

  if (found === undefined) {
    const tile = deposit.tile();

    // `entries` is in the order the cities were founded, and the sort keeps it for those as near.
    found = cities
      .filter((city: City): boolean => city.tiles().includes(tile))
      .sort(
        (a: City, b: City): number =>
          a.tile().distanceFrom(tile) - b.tile().distanceFrom(tile)
      );
    known.byDeposit.set(deposit, found);
  }

  return found;
};

/**
 * Who holds `deposit`: the player whose territory its tile is in. In a game without territory, the player with a city
 *  whose area has the tile in it. Where several cities' areas do, it's the one working the tile, then the nearest, then
 *  the first founded. A city that has been destroyed holds nothing.
 */
export const holderOfDeposit = (
  game: Game,
  deposit: Deposit
): Player | null => {
  if (hasTerritory(game)) {
    return holderOf(deposit.tile());
  }

  const working = game.workedTiles.getByTile(deposit.tile())?.city() ?? null,
    city =
      working !== null && !working.destroyed()
        ? working
        : // The registry keeps a destroyed city.
          citiesReaching(game, deposit).find((city) => !city.destroyed());

  return city?.player() ?? null;
};

/** Whether `player`, who holds `deposit`, gets what it has (`DepositUsable`). */
export const isUsable = (
  game: Game,
  player: Player,
  deposit: Deposit
): boolean =>
  game.rules
    .process(DepositUsable, deposit, player)
    .every((usable: boolean): boolean => usable);

/**
 * How much of `ResourceType` the deposits `player` holds and can use have, all told: nothing until they know it. What
 *  they lend or borrow isn't counted.
 */
export const supplied = (
  game: Game,
  player: Player,
  ResourceType: typeof Resource
): number =>
  knows(game, player, ResourceType)
    ? game
        .extension(deposits)
        .getByResource(ResourceType)
        .filter(
          (deposit) =>
            holderOfDeposit(game, deposit) === player &&
            isUsable(game, player, deposit)
        )
        .reduce((total, deposit) => total + deposit.amount(), 0)
    : 0;

/**
 * How much of `ResourceType` `player` has for their own use: what their deposits supply, less what they lend, and with
 *  what they borrow (`ResourceLent`). Below 0 where they lend more than they have left.
 */
export const held = (
  game: Game,
  player: Player,
  ResourceType: typeof Resource
): number =>
  game.rules
    .process(ResourceLent, player, ResourceType)
    .reduce(
      (total, lent) => total + lent,
      supplied(game, player, ResourceType)
    );

/** How much of `ResourceType` `player`'s units and city improvements use. */
export const used = (
  game: Game,
  player: Player,
  ResourceType: typeof Resource
): number =>
  [
    ...game.units.getByPlayer(player),
    ...game.cities
      .getByPlayer(player)
      .flatMap((city) => game.cityImprovements.getByCity(city)),
  ].reduce(
    (total, thing) =>
      total + needOf(game, thing.constructor as IConstructor, ResourceType),
    0
  );

/** What `player` has left of `ResourceType`: below 0 where they are short. */
export const free = (
  game: Game,
  player: Player,
  ResourceType: typeof Resource
): number =>
  held(game, player, ResourceType) - used(game, player, ResourceType);

/** Whether `player` has enough left of everything one more of `Type` uses. */
export const canSupply = (
  game: Game,
  player: Player,
  Type: IConstructor
): boolean =>
  needsOf(game, Type).every(
    ([ResourceType, amount]) => free(game, player, ResourceType) >= amount
  );

/** Whether `player` is short of anything one of `Type` uses. */
export const isShort = (
  game: Game,
  player: Player,
  Type: IConstructor
): boolean =>
  needsOf(game, Type).some(
    ([ResourceType]) => free(game, player, ResourceType) < 0
  );
