export type Environment = {
  port: number;
  frontendOrigin: string;
  mongodbUri: string;
  defaultLearnerId: string;
  learnerTimezone: string;
};

export function validateEnvironment(
  values: Record<string, unknown>,
): Environment {
  const port = Number(values.PORT ?? 3000);
  const frontendOrigin =
    typeof values.FRONTEND_ORIGIN === "string"
      ? values.FRONTEND_ORIGIN
      : "http://localhost:5173";
  const mongodbUri =
    typeof values.MONGODB_URI === "string" ? values.MONGODB_URI : "";
  const defaultLearnerId =
    typeof values.DEFAULT_LEARNER_ID === "string"
      ? values.DEFAULT_LEARNER_ID
      : "default-learner";
  const learnerTimezone =
    typeof values.LEARNER_TIMEZONE === "string"
      ? values.LEARNER_TIMEZONE
      : "Europe/Vienna";

  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("PORT must be a valid TCP port");
  }

  if (!URL.canParse(frontendOrigin)) {
    throw new Error("FRONTEND_ORIGIN must be a valid URL");
  }

  if (!mongodbUri) {
    throw new Error("MONGODB_URI is required");
  }

  try {
    Intl.DateTimeFormat("en", { timeZone: learnerTimezone });
  } catch {
    throw new Error("LEARNER_TIMEZONE must be a valid IANA timezone");
  }

  return {
    port,
    frontendOrigin,
    mongodbUri,
    defaultLearnerId,
    learnerTimezone,
  };
}
