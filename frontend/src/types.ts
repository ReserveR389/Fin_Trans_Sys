export type Direction = "DEBIT" | "CREDIT";

export interface Account {
  id: string;
  name: string;
  currency: string;
  archived: boolean;
}

export interface Transaction {
  id: string;
  accountId: string;
  amount: number;
  currency: string;
  direction: Direction;
  occurredAt: string;
  description: string | null;
}

export interface AuthResponse {
  accessToken: string;
  tokenType: "Bearer";
  expiresAt: string;
}

export interface Session {
  token: string;
  email: string;
}

export interface TransactionInput {
  accountId: string;
  amount: number;
  currency: string;
  direction: Direction;
  occurredAt: string;
  description: string;
}

export type AgentKey = "transaction-analysis" | "reconciliation" | "reporting";

export interface AgentStatus {
  provider: string;
  configured: boolean;
  maxRecordsPerRun: number;
  dataHandlingNotice: string;
}

export interface AgentFinding {
  title: string;
  detail: string;
  severity: "LOW" | "MEDIUM" | "HIGH";
  transactionIds: string[];
}

export interface CurrencyTotals {
  currency: string;
  transactionCount: number;
  credits: number;
  debits: number;
}

export interface AgentRunResponse {
  agent: AgentKey;
  agentName: string;
  summary: string;
  findings: AgentFinding[];
  transactionCount: number;
  totals: CurrencyTotals[];
  generatedAt: string;
}
