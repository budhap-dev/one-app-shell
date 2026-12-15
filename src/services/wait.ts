/** Stands in for the time a real service takes. The tests replace it, so they never really wait. */
export const wait = (ms: number) => new Promise<void>((done) => setTimeout(done, ms));
