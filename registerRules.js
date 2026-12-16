"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = void 0;
const Deposit_1 = require("./Deposit");
const Resource_1 = require("./Resource");
const defaultGame_1 = require("@civ-clone/core-game/defaultGame");
/** Deposits in `game`, saved and loaded. Which resources there are, and what needs them, is a rules package's. */
const register = (game) => {
    game.classes.register(Deposit_1.default, Resource_1.default);
};
exports.register = register;
// The plugin loader imports each package for this side effect.
(0, exports.register)(defaultGame_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=registerRules.js.map