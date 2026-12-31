import Bottleneck from "bottleneck";
import { BLOCKFROST_RATE_LIMITS } from "./providers";

const DEMETER_FREE_PLAN_PER_MINUTE = 300;

describe("Blockfrost rate limits", () => {
  it("stay within Demeter's free plan in any minute", () => {
    const refillsPerMinute =
      60_000 / BLOCKFROST_RATE_LIMITS.reservoirIncreaseInterval;

    expect(
      BLOCKFROST_RATE_LIMITS.reservoirIncreaseMaximum +
        refillsPerMinute * BLOCKFROST_RATE_LIMITS.reservoirIncreaseAmount
    ).toBeLessThanOrEqual(DEMETER_FREE_PLAN_PER_MINUTE);
  });

  it("let a burst through at once and hold back the rest", async () => {
    const limiter = new Bottleneck(BLOCKFROST_RATE_LIMITS);
    let started = 0;
    for (let i = 0; i < 150; i++) {
      void limiter
        .schedule(async () => {
          started++;
        })
        .catch(() => undefined);
    }

    await new Promise((resolve) => setTimeout(resolve, 500));
    expect(started).toBe(BLOCKFROST_RATE_LIMITS.reservoir);

    await limiter.stop({ dropWaitingJobs: true });
  });
});
