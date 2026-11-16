/** A clock is injected wherever "now" matters, so tests stay deterministic. */
export type Clock = () => Date;

/**
 * The single place that reads the system time. Pass it to the schema factories in production code;
 * tests pass a fixed clock instead.
 */
export const systemClock: Clock = () => new Date();
