import Deposit from './Deposit';
import Game from '@civ-clone/core-game/Game';
import { defaultGame } from '@civ-clone/core-game/defaultGame';

/** Deposits in `game`, saved and loaded. Which resources there are, and what needs them, is a rules package's. */
export const register = (game: Game): void => {
  game.classes.register(Deposit);
};

// The plugin loader imports each package for this side effect.
register(defaultGame);

export default register;
