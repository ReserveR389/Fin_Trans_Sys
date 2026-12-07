import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowDownLeft,
  ArrowUpRight,
  Bot,
  CheckCircle2,
  CircleAlert,
  FileText,
  GitCompareArrows,
  LoaderCircle,
  Play,
  ShieldAlert,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import { ApiError, getAgentStatus, runAgent } from "./api";
import type {
  AgentKey,
  AgentRunResponse,
  AgentStatus,
  Transaction,
} from "./types";

const agentCards: {
  key: AgentKey;
  title: string;
  description: string;
  icon: LucideIcon;
}[] = [
  {
    key: "transaction-analysis",
    title: "Transaction analysis",
    description: "Spot unusual activity and send potential concerns to a person for review.",
    icon: ShieldAlert,
  },
  {
    key: "reconciliation",
    title: "Reconciliation",
    description: "Find possible duplicate or near-duplicate entries within your ledger.",
    icon: GitCompareArrows,
  },
  {
    key: "reporting",
    title: "Activity report",
    description: "Get a concise overview backed by exact totals calculated by the server.",
    icon: FileText,
  },
];

export default function AgentsPanel({
  token,
  transactions,
  onUnauthorized,
}: {
  token: string;
  transactions: Transaction[];
  onUnauthorized: () => void;
}) {
  const [status, setStatus] = useState<AgentStatus | null>(null);
  const [statusError, setStatusError] = useState("");
  const [runError, setRunError] = useState("");
  const [running, setRunning] = useState<AgentKey | null>(null);
  const [results, setResults] = useState<Partial<Record<AgentKey, AgentRunResponse>>>({});

  useEffect(() => {
    let active = true;
    void getAgentStatus(token)
      .then((nextStatus) => {
        if (active) setStatus(nextStatus);
      })
      .catch((reason: unknown) => {
        if (!active) return;
        if (reason instanceof ApiError && reason.status === 401) {
          onUnauthorized();
          return;
        }
        setStatusError(reason instanceof Error ? reason.message : "Could not check agent availability.");
      });
    return () => {
      active = false;
    };
  }, [onUnauthorized, token]);

  const transactionById = useMemo(
    () => new Map(transactions.map((transaction) => [transaction.id, transaction])),
    [transactions],
  );

  async function handleRun(agent: AgentKey) {
    setRunning(agent);
    setRunError("");
    try {
      const result = await runAgent(token, agent);
      setResults((current) => ({ ...current, [agent]: result }));
    } catch (reason) {
      if (reason instanceof ApiError && reason.status === 401) {
        onUnauthorized();
        return;
      }
      setRunError(reason instanceof Error ? reason.message : "The agent could not complete its analysis.");
    } finally {
      setRunning(null);
    }
  }

  return (
    <section aria-labelledby="agents-heading" className="panel agents-panel" id="agents">
      <div className="agents-heading">
        <div>
          <span className="panel-kicker">ASSISTED REVIEW</span>
          <h2 id="agents-heading"><Sparkles size={17} /> AI agents</h2>
          <p>Analysis is read-only. Review findings before taking any action.</p>
        </div>
        <span className={`agent-provider-state${status?.configured ? " ready" : ""}`}>
          <span />
          {status ? (status.configured ? `${status.provider} ready` : "Setup required") : "Checking setup"}
        </span>
      </div>

      {status?.dataHandlingNotice && (
        <div className="agent-data-notice">
          <AlertTriangle size={16} />
          <span>{status.dataHandlingNotice}</span>
        </div>
      )}
      {!status?.configured && !statusError && (
        <div className="agent-setup-message">
          Add <code>ANTHROPIC_API_KEY</code> to the backend environment and restart the API to enable agent runs.
        </div>
      )}
      {statusError && <div className="agent-error" role="alert">{statusError}</div>}
      {runError && <div className="agent-error" role="alert">{runError}</div>}

      <div className="agent-card-grid">
        {agentCards.map(({ key, title, description, icon: Icon }) => {
          const result = results[key];
          return (
            <article className="agent-card" key={key}>
              <div className="agent-card-top">
                <span className="agent-icon"><Icon size={18} /></span>
                <button
                  className="agent-run-button"
                  disabled={!status?.configured || running !== null}
                  onClick={() => void handleRun(key)}
                  type="button"
                >
                  {running === key ? <LoaderCircle className="agent-spinner" size={14} /> : <Play size={13} />}
                  {running === key ? "Running" : "Run"}
                </button>
              </div>
              <h3>{title}</h3>
              <p>{description}</p>
              {result && (
                <div className="agent-result">
                  <div className="agent-result-summary">
                    <CheckCircle2 size={15} />
                    <span>{result.summary}</span>
                  </div>
                  <div className="agent-result-meta">
                    Analyzed {result.transactionCount} of your latest records
                  </div>
                  {result.totals.length > 0 && (
                    <div className="agent-totals">
                      {result.totals.map((total) => (
                        <div className="agent-total-row" key={total.currency}>
                          <strong>{total.currency}</strong>
                          <span>{total.transactionCount} entries</span>
                          <span className="agent-credit"><ArrowDownLeft size={12} /> {formatMoney(total.credits, total.currency)}</span>
                          <span className="agent-debit"><ArrowUpRight size={12} /> {formatMoney(total.debits, total.currency)}</span>
                        </div>
                      ))}
                    </div>
                  )}
                  {result.findings.length > 0 ? (
                    <div className="agent-findings">
                      {result.findings.map((finding, index) => (
                        <div className="agent-finding" key={`${finding.title}-${index}`}>
                          <span className={`finding-severity severity-${finding.severity.toLowerCase()}`}>
                            <CircleAlert size={12} /> {finding.severity} · Review
                          </span>
                          <strong>{finding.title}</strong>
                          <p>{finding.detail}</p>
                          {finding.transactionIds.length > 0 && (
                            <div className="finding-transactions">
                              {finding.transactionIds.map((id) => {
                                const transaction = transactionById.get(id);
                                const label = transaction?.description?.trim() || (transaction?.direction === "CREDIT" ? "Money received" : "Transaction");
                                return (
                                  <span key={id} title={id}>
                                    {label}
                                    {transaction && ` · ${formatMoney(Number(transaction.amount), transaction.currency)}`}
                                  </span>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="agent-no-findings">
                      {key === "reporting" ? "No additional observations." : "No items were flagged for review."}
                    </div>
                  )}
                  <small className="agent-generated">
                    Updated {new Date(result.generatedAt).toLocaleString()}
                  </small>
                </div>
              )}
            </article>
          );
        })}
      </div>
      {status && (
        <div className="agent-limit-note">
          <Bot size={14} />
          Each run analyzes at most the {status.maxRecordsPerRun} most recent active transactions across your accounts.
        </div>
      )}
    </section>
  );
}

function formatMoney(value: number, currency: string): string {
  return new Intl.NumberFormat(undefined, {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(value);
}
