import { Need } from './Rules';
import Deposit from './Deposit';
import Game from '@civ-clone/core-game/Game';
import { IConstructor } from '@civ-clone/core-registry/Registry';
import Player from '@civ-clone/core-player/Player';
import Resource from './Resource';
/** What one of `Type` uses, or an empty list for nothing. */
export declare const needsOf: (game: Game, Type: IConstructor) => Need[];
/** How much of `ResourceType` one of `Type` uses. */
export declare const needOf: (
  game: Game,
  Type: IConstructor,
  ResourceType: typeof Resource
) => number;
export declare const knows: (
  game: Game,
  player: Player,
  ResourceType: typeof Resource
) => boolean;
/**
 * Who holds `deposit`: the player whose territory its tile is in. In a game without territory, the player with a city
 *  whose area has the tile in it. Where several cities' areas do, it's the one working the tile, then the nearest, then
 *  the first founded. A city that has been destroyed holds nothing.
 */
export declare const holderOfDeposit: (
  game: Game,
  deposit: Deposit
) => Player | null;
/** Whether `player`, who holds `deposit`, gets what it has (`DepositUsable`). */
export declare const isUsable: (
  game: Game,
  player: Player,
  deposit: Deposit
) => boolean;
/**
 * How much of `ResourceType` the deposits `player` holds and can use have, all told: nothing until they know it. What
 *  they lend or borrow isn't counted.
 */
export declare const supplied: (
  game: Game,
  player: Player,
  ResourceType: typeof Resource
) => number;
/**
 * How much of `ResourceType` `player` has for their own use: what their deposits supply, less what they lend, and with
 *  what they borrow (`ResourceLent`). Below 0 where they lend more than they have left.
 */
export declare const held: (
  game: Game,
  player: Player,
  ResourceType: typeof Resource
) => number;
/** How much of `ResourceType` `player`'s units and city improvements use. */
export declare const used: (
  game: Game,
  player: Player,
  ResourceType: typeof Resource
) => number;
/** What `player` has left of `ResourceType`: below 0 where they are short. */
export declare const free: (
  game: Game,
  player: Player,
  ResourceType: typeof Resource
) => number;
/** Whether `player` has enough left of everything one more of `Type` uses. */
export declare const canSupply: (
  game: Game,
  player: Player,
  Type: IConstructor
) => boolean;
/** Whether `player` is short of anything one of `Type` uses. */
export declare const isShort: (
  game: Game,
  player: Player,
  Type: IConstructor
) => boolean;
