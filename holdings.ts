import { Need, ResourceKnown, ResourceNeed } from './Rules';
import City from '@civ-clone/core-city/City';
import Deposit, { deposits } from './Deposit';
import Game from '@civ-clone/core-game/Game';
import { IConstructor } from '@civ-clone/core-registry/Registry';
import Player from '@civ-clone/core-player/Player';
import Resource from './Resource';
import { holderOf, tileOwners } from '@civ-clone/core-territory/TileOwner';

// Each game's answers of `needsOf`, by type: the rules are asked once for each, and again only if a rule has been added
//  or taken away since.
const needs = new WeakMap<
  Game,
  { rules: number; byType: Map<unknown, Need[]> }
>();

/** What one of `Type` uses, or an empty list for nothing. */
export const needsOf = (game: Game, Type: IConstructor): Need[] => {
  const rules = game.rules.get(ResourceNeed).length;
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

/**
 * Who holds `deposit`: the player whose territory its tile is in. In a game without territory, the player with a city
 *  whose area has the tile in it. Where several cities' areas do, it's the one working the tile, then the nearest, then
 *  the first founded.
 */
export const holderOfDeposit = (
  game: Game,
  deposit: Deposit
): Player | null => {
  const tile = deposit.tile();

  if (hasTerritory(game)) {
    return holderOf(tile);
  }

  const working = game.workedTiles.getByTile(tile)?.city() ?? null;

  if (working !== null) {
    return working.player();
  }

  // `entries` is in the order the cities were founded, and the sort keeps it for those as near.
  const [nearest] = game.cities
    .entries()
    .filter((city: City): boolean => city.tiles().includes(tile))
    .sort(
      (a: City, b: City): number =>
        a.tile().distanceFrom(tile) - b.tile().distanceFrom(tile)
    );

  return nearest?.player() ?? null;
};

/** How much of `ResourceType` the deposits `player` holds have, all told: nothing until they know it. */
export const held = (
  game: Game,
  player: Player,
  ResourceType: typeof Resource
): number =>
  knows(game, player, ResourceType)
    ? game
        .extension(deposits)
        .getByResource(ResourceType)
        .filter((deposit) => holderOfDeposit(game, deposit) === player)
        .reduce((total, deposit) => total + deposit.amount(), 0)
    : 0;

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
