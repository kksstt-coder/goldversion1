import { describe, expect, it } from "vitest";
import { isTradeDue } from "@/lib/trade-lifecycle";

const started = "2027-01-02T14:00:00Z";
const at = (time: string) => Date.parse(`2027-01-02T${time}Z`);

describe("settling a trade left open by a closed app", () => {
  it("waits for the trade's own countdown before settling it", () => {
    expect(isTradeDue({ durationSeconds: 60, startedAt: started }, at("14:00:59"))).toBe(false);
    expect(isTradeDue({ durationSeconds: 60, startedAt: started }, at("14:01:00"))).toBe(true);
    expect(isTradeDue({ durationSeconds: 600, startedAt: started }, at("14:09:59"))).toBe(false);
    expect(isTradeDue({ durationSeconds: 600, startedAt: started }, at("14:10:00"))).toBe(true);
  });
  it("never settles an order whose duration or start time is missing", () => {
    expect(isTradeDue({ durationSeconds: null, startedAt: started }, at("15:00:00"))).toBe(false);
    expect(isTradeDue({ durationSeconds: 60, startedAt: "not a date" }, at("15:00:00"))).toBe(false);
  });
});
