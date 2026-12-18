# @civ-clone/core-resource

Resources a player holds and uses up by having things, for civ-clone. It has no resources of its own: those, and what
needs them, are a rules package's.

- `Resource`: the class each resource extends. Give each a name ending in `Resource`, as a terrain's special may already
  be called `Iron`.
- `deposits`: the game extension (`core-resource:deposits`), a registry of every `Deposit` in the world, saved with the
  game. A deposit is an amount of one resource on a tile, and a tile has one at most. It's the tile's and not its
  terrain's, so it stays as the terrain changes, and it changes nothing of what the tile yields.
- `placeDeposits(game, world, sources, random)`: puts deposits in a world. Each source names its terrains, the specials
  that are that resource, how far apart they are and how much each has.
- `ResourceNeed`: rules saying what each unit or city improvement of a type uses, for as long as it exists. The answer is
  kept for each type, so it can't depend on anything else.
- `ResourceKnown`: rules saying whether a player knows a resource. One saying so is enough. Deposits supply nobody
  who doesn't know their resource.
- `DepositUsable`: rules saying whether the player who holds a deposit gets what it has: it may need a mine first, say.
  Every one must say so; with no such rule, holding it is enough.
- `holderOfDeposit(game, deposit)`: the player whose territory its tile is in (core-territory). In a game without
  territory, the player with a city whose area has the tile: the one working it, then the nearest, then the first founded.
- `ResourceLent`: rules saying how much of a resource a player has from other players, or, below 0, has lent them. The
  answers are added up. What is borrowed counts even for a player who doesn't know the resource.
- `supplied`: what a player's own deposits give them.
- `held`, `used` and `free`: what a player has of a resource, worked out when asked. `held` is what their deposits supply
  with what they borrow, less what they lend. `free` is below 0 where they are short.
- `canSupply` and `isShort`: whether a player has enough left for one more of a type, and whether they're short of
  anything it uses.

[civ-clone/plugin-strategic-resources](https://github.com/civ-clone/plugin-strategic-resources) uses it.
