"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ResourceLent = exports.DepositUsable = exports.ResourceKnown = exports.ResourceNeed = void 0;
const Rule_1 = require("@civ-clone/core-rule/Rule");
/** What each unit or city improvement of a type uses. Every rule's answers are added together. */
class ResourceNeed extends Rule_1.default {
}
exports.ResourceNeed = ResourceNeed;
/** Whether a player knows a resource, and so sees its deposits and can use them. One rule saying so is enough. */
class ResourceKnown extends Rule_1.default {
}
exports.ResourceKnown = ResourceKnown;
/**
 * Whether the player who holds a deposit gets what it has: it might need a mine first, say. Every rule must say so, and
 *  with none, holding it is enough.
 */
class DepositUsable extends Rule_1.default {
}
exports.DepositUsable = DepositUsable;
/**
 * How much of a resource a player has from other players, or, below 0, has lent them. Every rule's answer is added to
 *  what their own deposits supply. It counts for a player who doesn't know the resource, and shows them no deposits.
 */
class ResourceLent extends Rule_1.default {
}
exports.ResourceLent = ResourceLent;
//# sourceMappingURL=Rules.js.map