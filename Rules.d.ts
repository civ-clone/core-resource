import Deposit from './Deposit';
import { IConstructor } from '@civ-clone/core-registry/Registry';
import Player from '@civ-clone/core-player/Player';
import Resource from './Resource';
import Rule from '@civ-clone/core-rule/Rule';
/** What something needs of a resource: how much of it one uses for as long as it exists. */
export type Need = [ResourceType: typeof Resource, amount: number];
/** What each unit or city improvement of a type uses. Every rule's answers are added together. */
export declare class ResourceNeed extends Rule<[IConstructor], Need[]> {}
/** Whether a player knows a resource, and so sees its deposits and can use them. One rule saying so is enough. */
export declare class ResourceKnown extends Rule<
  [Player, typeof Resource],
  boolean
> {}
/**
 * Whether the player who holds a deposit gets what it has: it might need a mine first, say. Every rule must say so, and
 *  with none, holding it is enough.
 */
export declare class DepositUsable extends Rule<[Deposit, Player], boolean> {}
/**
 * How much of a resource a player has from other players, or, below 0, has lent them. Every rule's answer is added to
 *  what their own deposits supply. It counts for a player who doesn't know the resource, and shows them no deposits.
 */
export declare class ResourceLent extends Rule<
  [Player, typeof Resource],
  number
> {}
