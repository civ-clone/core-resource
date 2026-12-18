import * as assert from 'assert';
import Deposit, { deposits } from '../Deposit';
import {
  DepositUsable,
  ResourceKnown,
  ResourceLent,
  ResourceNeed,
} from '../Rules';
import {
  canSupply,
  free,
  held,
  holderOfDeposit,
  isShort,
  needOf,
  supplied,
  used,
} from '../holdings';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import Game from '@civ-clone/core-game/Game';
import Resource from '../Resource';
import { tileOwners } from '@civ-clone/core-territory/TileOwner';

class HorsesResource extends Resource {}
class IronResource extends Resource {}

// Stand-ins: what the rules read of a tile, a city, a unit and a player.
class Rider {}
class Walker {}

const tileAt = (x: number): any => ({
    x: () => x,
    y: () => 0,
    distanceFrom: (other: any) => Math.abs(other.x() - x),
  }),
  cityOf = (player: any, tile: any, area: any[]): any => ({
    player: () => player,
    tile: () => tile,
    tiles: () => ({ includes: (other: any) => area.includes(other) }),
    destroyed: () => false,
  }),
  gameWith = ({
    cities = [] as any[],
    units = [] as any[],
    improvements = [] as any[],
    worker = null as any,
  }): Game => {
    const game = new Game();

    (game as any).cities = {
      entries: () => cities,
      getByPlayer: (player: any) =>
        cities.filter((city) => city.player() === player),
    };
    (game as any).units = {
      getByPlayer: (player: any) =>
        units.filter(([owner]) => owner === player).map(([, unit]) => unit),
    };
    (game as any).cityImprovements = { getByCity: () => improvements };
    (game as any).workedTiles = {
      getByTile: () => (worker === null ? null : { city: () => worker }),
    };
    game.rules.register(
      new ResourceNeed(
        new Criterion((Item: unknown): boolean => Item === Rider),
        new Effect((): any => [[HorsesResource, 1]])
      ),
      new ResourceKnown(
        new Effect((_: unknown, Type: unknown) => Type === HorsesResource)
      )
    );

    return game;
  };

describe('resources', () => {
  const a: any = { name: 'a' },
    b: any = { name: 'b' },
    tile = tileAt(3);

  it('are held by the nearest city with the tile in its area, and first by the one working it', () => {
    const far = cityOf(a, tileAt(0), [tile]),
      near = cityOf(b, tileAt(2), [tile]),
      outside = cityOf(a, tileAt(3), []),
      deposit = new Deposit(tile, HorsesResource, 2);

    assert.strictEqual(
      holderOfDeposit(gameWith({ cities: [outside, far, near] }), deposit),
      b
    );
    assert.strictEqual(
      holderOfDeposit(gameWith({ cities: [far, near], worker: far }), deposit),
      a
    );
    assert.strictEqual(
      holderOfDeposit(gameWith({ cities: [outside] }), deposit),
      null
    );
  });

  it('are held by whose territory the tile is in, where there is any', () => {
    const inArea = cityOf(a, tileAt(2), [tile]),
      owner = cityOf(b, tileAt(9), []),
      game = gameWith({ cities: [inArea, owner] }),
      deposit = new Deposit(tile, HorsesResource, 2);

    game.extension(tileOwners).claim(tileAt(50), owner);
    assert.strictEqual(holderOfDeposit(game, deposit), null);
    game.extension(tileOwners).claim(tile, owner);
    assert.strictEqual(holderOfDeposit(game, deposit), b);
  });

  it('run out as units use them, and a player can be short', () => {
    const game = gameWith({
      cities: [cityOf(a, tileAt(2), [tile])],
      units: [
        [a, new Rider()],
        [a, new Walker()],
        [b, new Rider()],
      ],
    });

    game.extension(deposits).register(new Deposit(tile, HorsesResource, 2));

    assert.strictEqual(held(game, a, HorsesResource), 2);
    assert.strictEqual(used(game, a, HorsesResource), 1);
    assert.strictEqual(free(game, a, HorsesResource), 1);
    assert.strictEqual(canSupply(game, a, Rider), true);
    assert.strictEqual(isShort(game, a, Rider), false);
    assert.strictEqual(canSupply(game, b, Rider), false);
    assert.strictEqual(isShort(game, b, Rider), true);
    assert.strictEqual(canSupply(game, b, Walker), true);
    assert.strictEqual(isShort(game, b, Walker), false);
  });

  it('are held by no one once the city is destroyed, or by the next', () => {
    const near = cityOf(a, tileAt(2), [tile]),
      far = cityOf(b, tileAt(0), [tile]),
      game = gameWith({ cities: [near, far] }),
      deposit = new Deposit(tile, HorsesResource, 2);

    assert.strictEqual(holderOfDeposit(game, deposit), a);
    near.destroyed = () => true;
    assert.strictEqual(holderOfDeposit(game, deposit), b);
    far.destroyed = () => true;
    assert.strictEqual(holderOfDeposit(game, deposit), null);
  });

  it('go to a new owner with the city, and to a nearer city founded later', () => {
    const city = cityOf(a, tileAt(0), [tile]),
      cities = [city],
      game = gameWith({ cities }),
      deposit = new Deposit(tile, HorsesResource, 2);

    assert.strictEqual(holderOfDeposit(game, deposit), a);
    city.player = () => b;
    assert.strictEqual(holderOfDeposit(game, deposit), b);
    cities.push(cityOf(a, tileAt(2), [tile]));
    assert.strictEqual(holderOfDeposit(game, deposit), a);
  });

  it('are held by the first founded of two cities as near', () => {
    assert.strictEqual(
      holderOfDeposit(
        gameWith({
          cities: [cityOf(b, tileAt(4), [tile]), cityOf(a, tileAt(2), [tile])],
        }),
        new Deposit(tile, HorsesResource, 2)
      ),
      b
    );
  });

  it('are used by city improvements as well as units', () => {
    const game = gameWith({
      cities: [cityOf(a, tileAt(2), [tile])],
      units: [[a, new Rider()]],
      improvements: [new Rider(), new Walker()],
    });

    assert.strictEqual(used(game, a, HorsesResource), 2);
  });

  it('are needed as the rules say now, when one takes the place of another', () => {
    const game = gameWith({}),
      rule = (ResourceType: typeof Resource) =>
        new ResourceNeed(
          'test:need/walker',
          new Criterion((Item: unknown): boolean => Item === Walker),
          new Effect((): any => [[ResourceType, 1]])
        );

    game.rules.register(rule(HorsesResource));
    assert.strictEqual(needOf(game, Walker, HorsesResource), 1);
    game.rules.replace('test:need/walker', rule(IronResource));
    assert.strictEqual(needOf(game, Walker, HorsesResource), 0);
    assert.strictEqual(needOf(game, Walker, IronResource), 1);
  });

  it('give a player nothing until they know of them', () => {
    const game = gameWith({ cities: [cityOf(a, tileAt(2), [tile])] });

    game.extension(deposits).register(new Deposit(tile, IronResource, 4));

    assert.strictEqual(held(game, a, IronResource), 0);
  });

  it('count only from the deposits every rule says can be used', () => {
    const other = tileAt(4),
      game = gameWith({ cities: [cityOf(a, tileAt(2), [tile, other])] }),
      usable = new Set<unknown>(),
      asked: unknown[] = [];

    game
      .extension(deposits)
      .register(
        new Deposit(tile, HorsesResource, 2),
        new Deposit(other, HorsesResource, 3)
      );
    assert.strictEqual(held(game, a, HorsesResource), 5);

    game.rules.register(
      new DepositUsable(
        new Effect((deposit: Deposit, player: unknown): boolean => {
          asked.push(player);

          return usable.has(deposit.tile());
        })
      )
    );
    assert.strictEqual(held(game, a, HorsesResource), 0);
    usable.add(other);
    assert.strictEqual(held(game, a, HorsesResource), 3);
    assert.ok(asked.every((player) => player === a));

    // One more rule refusing it is enough.
    game.rules.register(new DepositUsable(new Effect((): boolean => false)));
    assert.strictEqual(held(game, a, HorsesResource), 0);
  });

  it('are lent and borrowed on top of what deposits supply, known or not', () => {
    const b: any = {},
      game = gameWith({
        cities: [cityOf(a, tileAt(2), [tile])],
        units: [[b, new Rider()]],
      }),
      lend = (amount: number, ResourceType: unknown) =>
        game.rules.register(
          new ResourceLent(
            new Criterion(
              (_: unknown, Asked: unknown): boolean => Asked === ResourceType
            ),
            new Effect((player: unknown): number =>
              player === a ? -amount : amount
            )
          )
        );

    game.extension(deposits).register(new Deposit(tile, HorsesResource, 2));
    assert.strictEqual(isShort(game, b, Rider as any), true);

    lend(1, HorsesResource);
    assert.deepStrictEqual(
      [held(game, a, HorsesResource), held(game, b, HorsesResource)],
      [1, 1]
    );
    assert.strictEqual(isShort(game, b, Rider as any), false);

    // Every rule's answer counts, and a lender can be left with less than nothing.
    lend(2, HorsesResource);
    assert.strictEqual(held(game, a, HorsesResource), -1);
    assert.strictEqual(supplied(game, a, HorsesResource), 2);
    assert.strictEqual(supplied(game, b, HorsesResource), 0);

    // Nobody here knows iron.
    lend(1, IronResource);
    assert.strictEqual(held(game, b, IronResource), 1);
  });

  it('have one deposit to a tile', () => {
    const registry = new Game().extension(deposits);

    registry.register(new Deposit(tile, HorsesResource, 2));
    assert.throws(() => registry.register(new Deposit(tile, IronResource, 2)));
    assert.strictEqual(registry.getByTile(tile)?.resource(), HorsesResource);
  });
});
