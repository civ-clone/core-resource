/**
 * Something a place yields that a player can hold and spend, such as iron. Resources are named by their classes, each
 *  extending this one, and never made: what is in the world is a `Deposit` of one. Each class's name ends in
 *  `Resource`, as a terrain's special may already be called `Iron`.
 */
export declare class Resource {}
export default Resource;
