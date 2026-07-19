import { LearnerSchema } from "./learner.schema";

describe("LearnerSchema", () => {
  it("uses MongoDB's inherently unique string identifier", () => {
    expect(LearnerSchema.path("_id").instance).toBe("String");
  });
});
