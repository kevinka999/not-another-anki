export type Environment = {
  port: number;
  frontendOrigin: string;
};

export function validateEnvironment(values: Record<string, unknown>): Environment {
  const port = Number(values.PORT ?? 3000);
  const frontendOrigin =
    typeof values.FRONTEND_ORIGIN === "string" ? values.FRONTEND_ORIGIN : "http://localhost:5173";
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("PORT must be a valid TCP port");
  }
  if (!URL.canParse(frontendOrigin)) {
    throw new Error("FRONTEND_ORIGIN must be a valid URL");
  }
  return { port, frontendOrigin };
}
