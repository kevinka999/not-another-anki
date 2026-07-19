import { calendarDay } from "./get-collection-progress.use-case";

describe("calendarDay", () => {
  it("uses the configured learner timezone", () => {
    const instant = new Date("2026-07-19T22:30:00Z");
    expect(calendarDay(instant, "Europe/Vienna")).toBe("2026-07-20");
    expect(calendarDay(instant, "America/New_York")).toBe("2026-07-19");
  });
});
