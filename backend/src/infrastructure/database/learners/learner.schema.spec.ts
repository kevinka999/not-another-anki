import { LearnerSchema } from "./learner.schema";

describe("LearnerSchema", () => {
  it("indexes the stable learner identifier uniquely", () => {
    expect(LearnerSchema.path("_id").options).toMatchObject({ required: true, unique: true, index: true });
  });
});
