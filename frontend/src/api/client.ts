export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string | undefined,
    message: string,
  ) {
    super(message);
  }
}

const apiUrl = import.meta.env.VITE_API_URL ?? "http://localhost:3000/api";
export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${apiUrl}${path}`, {
    ...init,
    headers: { "Content-Type": "application/json", ...init?.headers },
  });

  if (!response.ok) {
    const body = (await response.json().catch(() => ({}))) as {
      error?: string | { code?: string; message?: string };
      message?: string;
    };
    const nested = typeof body.error === "object" ? body.error : undefined;

    throw new ApiError(
      response.status,
      nested?.code,
      nested?.message ??
        body.message ??
        (typeof body.error === "string" ? body.error : "Request failed"),
    );
  }

  return response.json() as Promise<T>;
}
