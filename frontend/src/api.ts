import type {
  Account,
  AgentKey,
  AgentRunResponse,
  AgentStatus,
  AuthResponse,
  Session,
  Transaction,
  TransactionInput,
} from "./types";

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? "/api";

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

async function request<T>(
  path: string,
  options: RequestInit = {},
  token?: string,
): Promise<T> {
  const headers = new Headers(options.headers);
  if (options.body) headers.set("Content-Type", "application/json");
  if (token) headers.set("Authorization", `Bearer ${token}`);

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const body: unknown = await response.json().catch(() => null);
    const message =
      typeof body === "object" &&
      body !== null &&
      "message" in body &&
      typeof body.message === "string"
        ? body.message
        : `Request failed (${response.status})`;
    throw new ApiError(message, response.status);
  }

  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

export async function authenticate(
  email: string,
  password: string,
  mode: "login" | "signup",
): Promise<Session> {
  const auth = await request<AuthResponse>(`/auth/${mode}`, {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
  return { token: auth.accessToken, email: email.trim().toLowerCase() };
}

export function getAccounts(token: string): Promise<Account[]> {
  return request("/accounts", {}, token);
}

export function createAccount(
  token: string,
  name: string,
  currency: string,
): Promise<Account> {
  return request(
    "/accounts",
    { method: "POST", body: JSON.stringify({ name, currency }) },
    token,
  );
}

export function getTransactions(token: string): Promise<Transaction[]> {
  return request("/transactions", {}, token);
}

export function getAgentStatus(token: string): Promise<AgentStatus> {
  return request("/agents/status", {}, token);
}

export function runAgent(token: string, agent: AgentKey): Promise<AgentRunResponse> {
  return request(
    `/agents/${encodeURIComponent(agent)}/run`,
    { method: "POST" },
    token,
  );
}

export function createTransaction(
  token: string,
  transaction: TransactionInput,
): Promise<Transaction> {
  return request(
    "/transactions",
    { method: "POST", body: JSON.stringify(transaction) },
    token,
  );
}

export function updateTransaction(
  token: string,
  id: string,
  transaction: TransactionInput,
): Promise<Transaction> {
  return request(
    `/transactions/${encodeURIComponent(id)}`,
    { method: "PUT", body: JSON.stringify(transaction) },
    token,
  );
}

export function deleteTransaction(token: string, id: string): Promise<void> {
  return request(`/transactions/${encodeURIComponent(id)}`, { method: "DELETE" }, token);
}
