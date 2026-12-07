import {
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  CalendarDays,
  Check,
  ChevronDown,
  Clock3,
  CreditCard,
  Ellipsis,
  Eye,
  EyeOff,
  FileText,
  Filter,
  Landmark,
  LockKeyhole,
  LogOut,
  Menu,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  Wallet,
  X,
} from "lucide-react";
import AgentsPanel from "./AgentsPanel";
import {
  type FormEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  ApiError,
  authenticate,
  createAccount,
  createTransaction,
  deleteTransaction,
  getAccounts,
  getTransactions,
  updateTransaction,
} from "./api";
import type {
  Account,
  Direction,
  Session,
  Transaction,
  TransactionInput,
} from "./types";

const SESSION_KEY = "fintrans.session";

function readSession(): Session | null {
  try {
    const saved: unknown = JSON.parse(sessionStorage.getItem(SESSION_KEY) ?? "null");
    if (
      typeof saved === "object" &&
      saved !== null &&
      "token" in saved &&
      typeof saved.token === "string" &&
      "email" in saved &&
      typeof saved.email === "string"
    ) {
      return { token: saved.token, email: saved.email };
    }
  } catch {
    sessionStorage.removeItem(SESSION_KEY);
  }
  return null;
}

function App() {
  const [session, setSession] = useState<Session | null>(readSession);

  const signIn = (nextSession: Session) => {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(nextSession));
    setSession(nextSession);
  };

  const signOut = useCallback(() => {
    sessionStorage.removeItem(SESSION_KEY);
    setSession(null);
  }, []);

  return session ? (
    <Dashboard key={session.email} session={session} onSignOut={signOut} />
  ) : (
    <LoginPage onAuthenticated={signIn} />
  );
}

function Brand({ inverse = false }: { inverse?: boolean }) {
  return (
    <div className={`brand${inverse ? " brand-inverse" : ""}`}>
      <span className="brand-mark" aria-hidden="true">
        <Landmark size={21} strokeWidth={2.2} />
      </span>
      <span>fintrans</span>
    </div>
  );
}

function LoginPage({
  onAuthenticated,
}: {
  onAuthenticated: (session: Session) => void;
}) {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      onAuthenticated(await authenticate(email, password, mode));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Unable to sign in right now.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-story">
        <div className="story-glow story-glow-one" />
        <div className="story-glow story-glow-two" />
        <div className="auth-story-inner">
          <Brand inverse />
          <div className="story-copy">
            <span className="eyebrow eyebrow-on-dark">
              <Sparkles size={14} /> A little more clarity
            </span>
            <h1>
              Your money,
              <br />
              <span>in good hands.</span>
            </h1>
            <p>
              A calmer way to keep up with every account, every movement, and
              every detail.
            </p>
          </div>
          <div className="story-preview" aria-hidden="true">
            <div className="preview-heading">
              <span className="preview-icon">
                <ArrowUpRight size={17} />
              </span>
              <span>Monthly activity</span>
              <span className="preview-period">Last 6 months</span>
            </div>
            <div className="preview-chart">
              {[36, 57, 43, 74, 58, 86, 62, 92, 67, 78, 57, 88, 63, 97, 72, 83].map(
                (height, index) => (
                  <span
                    className={index > 12 ? "preview-bar preview-bar-accent" : "preview-bar"}
                    key={index}
                    style={{ height: `${height}%` }}
                  />
                ),
              )}
            </div>
            <div className="preview-legend">
              <span>
                <i className="legend-dot" /> Everything, in one place
              </span>
              <ShieldCheck size={17} />
            </div>
          </div>
          <p className="story-footnote">Private by design. Yours to explore.</p>
        </div>
      </section>

      <section className="auth-panel">
        <div className="auth-panel-top">
          <Brand />
          <span>
            {mode === "login" ? "New here?" : "Already have an account?"}{" "}
            <button
              className="text-button"
              onClick={() => {
                setMode(mode === "login" ? "signup" : "login");
                setError("");
              }}
              type="button"
            >
              {mode === "login" ? "Create an account" : "Sign in"}
            </button>
          </span>
        </div>

        <div className="auth-form-wrap">
          <div className="mobile-auth-intro">
            <span className="eyebrow">
              <Sparkles size={14} /> Your finances, made clearer
            </span>
          </div>
          <div className="auth-heading">
            <div className="auth-icon">
              <LockKeyhole size={21} />
            </div>
            <h2>{mode === "login" ? "Welcome back" : "Create your account"}</h2>
            <p>
              {mode === "login"
                ? "Sign in to pick up right where you left off."
                : "A more considered way to manage your money starts here."}
            </p>
          </div>

          <form className="auth-form" onSubmit={handleSubmit}>
            <label className="field-label" htmlFor="auth-email">
              Email address
            </label>
            <div className="input-shell">
              <input
                autoComplete="email"
                id="auth-email"
                maxLength={254}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                required
                type="email"
                value={email}
              />
            </div>

            <div className="label-row">
              <label className="field-label" htmlFor="auth-password">
                Password
              </label>
              {mode === "login" && (
                <span className="form-hint">At least 12 characters</span>
              )}
            </div>
            <div className="input-shell password-shell">
              <input
                autoComplete={mode === "login" ? "current-password" : "new-password"}
                id="auth-password"
                maxLength={72}
                minLength={mode === "signup" ? 12 : 1}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Enter your password"
                required
                type={showPassword ? "text" : "password"}
                value={password}
              />
              <button
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="icon-button password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                type="button"
              >
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>

            {error && (
              <div className="form-error" role="alert">
                {error}
              </div>
            )}
            <button className="button button-primary auth-submit" disabled={busy} type="submit">
              {busy ? "One moment…" : mode === "login" ? "Sign in securely" : "Create account"}
              {!busy && <ArrowRight size={17} />}
            </button>
            <div className="secure-caption">
              <ShieldCheck size={15} /> Your information is private and protected
            </div>
          </form>
        </div>
        <footer className="auth-footer">
          <span>© 2026 Fintrans</span>
          <a href="mailto:support@example.com">Need a hand?</a>
        </footer>
      </section>
    </main>
  );
}

function Dashboard({
  session,
  onSignOut,
}: {
  session: Session;
  onSignOut: () => void;
}) {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [activeAccount, setActiveAccount] = useState("all");
  const [search, setSearch] = useState("");
  const [directionFilter, setDirectionFilter] = useState<"ALL" | Direction>("ALL");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");
  const [modal, setModal] = useState<
    | { type: "transaction"; transaction?: Transaction }
    | { type: "account" }
    | null
  >(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const refresh = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      const [nextAccounts, nextTransactions] = await Promise.all([
        getAccounts(session.token),
        getTransactions(session.token),
      ]);
      setAccounts(nextAccounts.filter((account) => !account.archived));
      setTransactions(nextTransactions);
      setActiveAccount((current) =>
        current !== "all" && !nextAccounts.some((account) => account.id === current && !account.archived)
          ? "all"
          : current,
      );
    } catch (reason) {
      if (reason instanceof ApiError && reason.status === 401) {
        onSignOut();
        return;
      }
      setLoadError(reason instanceof Error ? reason.message : "Could not load your activity.");
    } finally {
      setLoading(false);
    }
  }, [onSignOut, session.token]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const accountById = useMemo(
    () => new Map(accounts.map((account) => [account.id, account])),
    [accounts],
  );
  const accountTransactions = useMemo(
    () =>
      activeAccount === "all"
        ? transactions
        : transactions.filter((transaction) => transaction.accountId === activeAccount),
    [activeAccount, transactions],
  );
  const visibleTransactions = useMemo(() => {
    const query = search.trim().toLowerCase();
    return accountTransactions.filter((transaction) => {
      const accountName = accountById.get(transaction.accountId)?.name ?? "";
      const matchesDirection =
        directionFilter === "ALL" || transaction.direction === directionFilter;
      const matchesSearch =
        !query ||
        [transaction.description, accountName, transaction.currency, transaction.direction]
          .filter(Boolean)
          .some((value) => value?.toLowerCase().includes(query));
      return matchesDirection && matchesSearch;
    });
  }, [accountById, accountTransactions, directionFilter, search]);

  const metrics = useMemo(() => {
    const monthStart = new Date();
    monthStart.setDate(1);
    monthStart.setHours(0, 0, 0, 0);
    const monthTransactions = accountTransactions.filter(
      (transaction) => new Date(transaction.occurredAt) >= monthStart,
    );
    const credits = monthTransactions
      .filter((transaction) => transaction.direction === "CREDIT")
      .reduce((total, transaction) => total + Number(transaction.amount), 0);
    const debits = monthTransactions
      .filter((transaction) => transaction.direction === "DEBIT")
      .reduce((total, transaction) => total + Number(transaction.amount), 0);
    return { credits, debits, count: monthTransactions.length };
  }, [accountTransactions]);

  const chartMonths = useMemo(() => {
    const today = new Date();
    const months = Array.from({ length: 6 }, (_, index) => {
      const date = new Date(today.getFullYear(), today.getMonth() - 5 + index, 1);
      return {
        key: `${date.getFullYear()}-${date.getMonth()}`,
        name: date.toLocaleDateString(undefined, { month: "short" }),
        credits: 0,
        debits: 0,
      };
    });
    const monthLookup = new Map(months.map((month) => [month.key, month]));
    for (const transaction of accountTransactions) {
      const date = new Date(transaction.occurredAt);
      const month = monthLookup.get(`${date.getFullYear()}-${date.getMonth()}`);
      if (!month) continue;
      if (transaction.direction === "CREDIT") month.credits += Number(transaction.amount);
      else month.debits += Number(transaction.amount);
    }
    const maximum = Math.max(...months.map((month) => month.credits + month.debits), 1);
    return months.map((month) => ({
      ...month,
      creditHeight: (month.credits / maximum) * 100,
      debitHeight: (month.debits / maximum) * 100,
    }));
  }, [accountTransactions]);

  const selectedAccount = accounts.find((account) => account.id === activeAccount);
  const currency = selectedAccount?.currency ?? accounts[0]?.currency ?? "USD";
  const accountName = selectedAccount?.name ?? "All accounts";

  async function saveTransaction(input: TransactionInput, existing?: Transaction) {
    setSaving(true);
    setNotice("");
    try {
      if (existing) {
        await updateTransaction(session.token, existing.id, input);
        setNotice("Transaction updated.");
      } else {
        await createTransaction(session.token, input);
        setNotice("Transaction added to your history.");
      }
      setModal(null);
      await refresh();
    } catch (reason) {
      if (reason instanceof ApiError && reason.status === 401) {
        onSignOut();
      }
      throw reason;
    } finally {
      setSaving(false);
    }
  }

  async function addAccount(name: string, nextCurrency: string) {
    setSaving(true);
    setNotice("");
    try {
      const account = await createAccount(session.token, name, nextCurrency);
      setModal(null);
      await refresh();
      setActiveAccount(account.id);
      setNotice("Your account is ready.");
    } catch (reason) {
      if (reason instanceof ApiError && reason.status === 401) onSignOut();
      throw reason;
    } finally {
      setSaving(false);
    }
  }

  async function removeTransaction(transaction: Transaction) {
    const label = transaction.description?.trim() || "this transaction";
    if (!window.confirm(`Archive ${label}? It will be removed from your activity list.`)) return;
    setNotice("");
    try {
      await deleteTransaction(session.token, transaction.id);
      setNotice("Transaction archived.");
      await refresh();
    } catch (reason) {
      if (reason instanceof ApiError && reason.status === 401) {
        onSignOut();
        return;
      }
      setNotice(reason instanceof Error ? reason.message : "Could not archive transaction.");
    }
  }

  return (
    <div className="app-shell">
      <aside className={`sidebar${sidebarOpen ? " sidebar-open" : ""}`}>
        <div className="sidebar-brand">
          <Brand />
          <button
            aria-label="Close navigation"
            className="icon-button sidebar-close"
            onClick={() => setSidebarOpen(false)}
            type="button"
          >
            <X size={20} />
          </button>
        </div>
        <div className="workspace-label">WORKSPACE</div>
        <nav aria-label="Main navigation" className="sidebar-nav">
          <a
            className="nav-item nav-item-active"
            href="#overview"
            onClick={() => setSidebarOpen(false)}
          >
            <Wallet size={18} />
            <span>Overview</span>
          </a>
          <a
            className="nav-item"
            href="#transactions"
            onClick={() => setSidebarOpen(false)}
          >
            <ArrowLeftRight size={18} />
            <span>Transactions</span>
            {transactions.length > 0 && (
              <span className="nav-count">{transactions.length}</span>
            )}
          </a>
          <a
            className="nav-item"
            href="#agents"
            onClick={() => setSidebarOpen(false)}
          >
            <Sparkles size={18} />
            <span>AI agents</span>
          </a>
        </nav>

        <div className="sidebar-account-heading">
          <div className="workspace-label">YOUR ACCOUNTS</div>
          <button
            aria-label="Add account"
            className="icon-button small-add"
            onClick={() => setModal({ type: "account" })}
            type="button"
          >
            <Plus size={16} />
          </button>
        </div>
        <div className="sidebar-accounts">
          {accounts.length === 0 ? (
            <p className="sidebar-empty">Add an account to get started.</p>
          ) : (
            accounts.map((account) => (
              <button
                className={`account-nav-item${activeAccount === account.id ? " account-nav-active" : ""}`}
                key={account.id}
                onClick={() => {
                  setActiveAccount(account.id);
                  setSidebarOpen(false);
                }}
                type="button"
              >
                <span className="account-nav-icon">
                  <CreditCard size={15} />
                </span>
                <span className="account-nav-text">
                  <span>{account.name}</span>
                  <small>{account.currency}</small>
                </span>
                <span className="account-nav-dot" />
              </button>
            ))
          )}
        </div>

        <div className="sidebar-bottom">
          <div className="secure-card">
            <span className="secure-card-icon">
              <ShieldCheck size={17} />
            </span>
            <div>
              <strong>Your data stays yours</strong>
              <span>Private and protected</span>
            </div>
            <Check className="secure-card-check" size={15} />
          </div>
          <div className="profile-card">
            <span className="avatar">{initials(session.email)}</span>
            <span className="profile-copy">
              <strong>{session.email.split("@")[0]}</strong>
              <small>Personal workspace</small>
            </span>
            <button
              aria-label="Sign out"
              className="icon-button profile-action"
              onClick={onSignOut}
              title="Sign out"
              type="button"
            >
              <LogOut size={17} />
            </button>
          </div>
        </div>
      </aside>

      {sidebarOpen && (
        <button
          aria-label="Close navigation overlay"
          className="sidebar-scrim"
          onClick={() => setSidebarOpen(false)}
          type="button"
        />
      )}

      <main className="main-content" id="overview">
        <header className="topbar">
          <div className="topbar-leading">
            <button
              aria-label="Open navigation"
              className="icon-button mobile-menu"
              onClick={() => setSidebarOpen(true)}
              type="button"
            >
              <Menu size={21} />
            </button>
            <div className="breadcrumb">
              <span>Workspace</span>
              <span className="breadcrumb-slash">/</span>
              <strong>Overview</strong>
            </div>
          </div>
          <div className="topbar-actions">
            <span className="today-label">
              <CalendarDays size={15} />
              {new Date().toLocaleDateString(undefined, {
                weekday: "short",
                month: "short",
                day: "numeric",
              })}
            </span>
            <span className="topbar-avatar">{initials(session.email)}</span>
          </div>
        </header>

        <div className="dashboard-body">
          <div className="page-heading">
            <div>
              <span className="eyebrow">
                <span className="eyebrow-dot" />
                YOUR FINANCIAL OVERVIEW
              </span>
              <h1>Good to see you, {session.email.split("@")[0]}.</h1>
              <p>Here’s what’s happening across your accounts.</p>
            </div>
            <div className="heading-actions">
              <label className="account-select-wrap">
                <Landmark size={16} />
                <select
                  aria-label="Filter by account"
                  onChange={(event) => setActiveAccount(event.target.value)}
                  value={activeAccount}
                >
                  <option value="all">All accounts</option>
                  {accounts.map((account) => (
                    <option key={account.id} value={account.id}>
                      {account.name}
                    </option>
                  ))}
                </select>
                <ChevronDown size={15} />
              </label>
              <button
                className="button button-primary new-transaction"
                disabled={!accounts.length || loading}
                onClick={() => setModal({ type: "transaction" })}
                type="button"
              >
                <Plus size={17} />
                <span>New transaction</span>
              </button>
            </div>
          </div>

          {notice && (
            <div className="notice" role="status">
              <BadgeCheck size={17} />
              <span>{notice}</span>
              <button
                aria-label="Dismiss notification"
                className="icon-button"
                onClick={() => setNotice("")}
                type="button"
              >
                <X size={16} />
              </button>
            </div>
          )}

          {loadError && (
            <div className="load-error" role="alert">
              <span>{loadError}</span>
              <button className="text-button" onClick={() => void refresh()} type="button">
                Try again
              </button>
            </div>
          )}

          <section aria-label="Activity summary" className="metric-grid">
            <article className="metric-card metric-card-featured">
              <div className="metric-top">
                <span className="metric-icon metric-icon-light">
                  <ArrowLeftRight size={17} />
                </span>
                <span className="metric-period">THIS MONTH</span>
                <button aria-label={`Current view: ${accountName}`} className="icon-button metric-menu" type="button">
                  <Ellipsis size={19} />
                </button>
              </div>
              <span className="metric-label">Net activity</span>
              <strong className="metric-value">
                {loading ? "—" : formatMoney(metrics.credits - metrics.debits, currency)}
              </strong>
              <span className="metric-caption">Credits minus debits · {accountName}</span>
              <span className="metric-corner-mark" aria-hidden="true">
                <ArrowUpRight size={79} strokeWidth={0.75} />
              </span>
            </article>
            <MetricCard
              icon={<ArrowDownLeft size={17} />}
              label="Money in"
              amount={metrics.credits}
              currency={currency}
              loading={loading}
              accent="green"
              caption="Credits this month"
            />
            <MetricCard
              icon={<ArrowUpRight size={17} />}
              label="Money out"
              amount={metrics.debits}
              currency={currency}
              loading={loading}
              accent="orange"
              caption="Debits this month"
            />
            <MetricCard
              icon={<FileText size={17} />}
              label="Activity"
              amount={metrics.count}
              currency=""
              loading={loading}
              accent="lavender"
              caption="Transactions this month"
              count
            />
          </section>

          <section className="insights-grid">
            <article className="panel activity-panel">
              <div className="panel-heading">
                <div>
                  <span className="panel-kicker">A CLOSER LOOK</span>
                  <h2>Money in & out</h2>
                </div>
                <span className="chart-period">Last 6 months</span>
              </div>
              <div className="chart-legend">
                <span>
                  <i className="legend-dot legend-in" /> Money in
                </span>
                <span>
                  <i className="legend-dot legend-out" /> Money out
                </span>
                <span className="chart-total-caption">
                  {accountTransactions.length} transactions
                </span>
              </div>
              <div aria-label="Monthly transaction volume" className="chart-area" role="img">
                <div className="chart-grid-lines">
                  <span />
                  <span />
                  <span />
                </div>
                <div className="chart-columns">
                  {chartMonths.map((month) => (
                    <div className="chart-month" key={month.key}>
                      <div className="bar-stack">
                        {month.credits > 0 && (
                          <span
                            className="bar bar-in"
                            style={{ height: `${Math.max(month.creditHeight, 3)}%` }}
                            title={`${month.name}: ${formatMoney(month.credits, currency)} in`}
                          />
                        )}
                        {month.debits > 0 && (
                          <span
                            className="bar bar-out"
                            style={{ height: `${Math.max(month.debitHeight, 3)}%` }}
                            title={`${month.name}: ${formatMoney(month.debits, currency)} out`}
                          />
                        )}
                      </div>
                      <span className="chart-month-label">{month.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            </article>

            <article className="panel distribution-panel">
              <div className="panel-heading">
                <div>
                  <span className="panel-kicker">RIGHT NOW</span>
                  <h2>Month at a glance</h2>
                </div>
                <span className="panel-heading-icon">
                  <Clock3 size={17} />
                </span>
              </div>
              <div className="month-total">
                <strong>{loading ? "—" : metrics.count}</strong>
                <span>transactions recorded this month</span>
              </div>
              <div className="month-progress" aria-label="Share of activity">
                <span
                  className="progress-credit"
                  style={{
                    width: `${metrics.credits + metrics.debits === 0 ? 50 : (metrics.credits / (metrics.credits + metrics.debits)) * 100}%`,
                  }}
                />
                <span className="progress-debit" />
              </div>
              <div className="distribution-rows">
                <div>
                  <span className="distribution-label">
                    <i className="legend-dot legend-in" /> Money in
                  </span>
                  <strong>{loading ? "—" : formatMoney(metrics.credits, currency)}</strong>
                </div>
                <div>
                  <span className="distribution-label">
                    <i className="legend-dot legend-out" /> Money out
                  </span>
                  <strong>{loading ? "—" : formatMoney(metrics.debits, currency)}</strong>
                </div>
              </div>
              <p className="insight-note">
                <Sparkles size={14} />
                <span>Every number comes from your recorded transactions.</span>
              </p>
            </article>
          </section>

          <section className="panel transactions-panel" id="transactions">
            <div className="transactions-heading">
              <div className="transactions-title">
                <div>
                  <span className="panel-kicker">YOUR LEDGER</span>
                  <h2>Recent transactions</h2>
                </div>
                <span className="transaction-count">{visibleTransactions.length}</span>
              </div>
              <div className="transaction-tools">
                <label className="search-input">
                  <Search size={16} />
                  <input
                    aria-label="Search transaction history"
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search activity"
                    type="search"
                    value={search}
                  />
                  {search && (
                    <button
                      aria-label="Clear search"
                      className="icon-button clear-search"
                      onClick={() => setSearch("")}
                      type="button"
                    >
                      <X size={14} />
                    </button>
                  )}
                </label>
                <label className="filter-select">
                  <Filter size={15} />
                  <select
                    aria-label="Filter by transaction type"
                    onChange={(event) => setDirectionFilter(event.target.value as "ALL" | Direction)}
                    value={directionFilter}
                  >
                    <option value="ALL">All activity</option>
                    <option value="CREDIT">Money in</option>
                    <option value="DEBIT">Money out</option>
                  </select>
                  <ChevronDown size={14} />
                </label>
                <button
                  aria-label="Add transaction"
                  className="button button-primary mobile-add"
                  disabled={!accounts.length}
                  onClick={() => setModal({ type: "transaction" })}
                  type="button"
                >
                  <Plus size={17} />
                </button>
              </div>
            </div>
            <div className="transaction-table-wrap">
              <table className="transaction-table">
                <thead>
                  <tr>
                    <th scope="col">Transaction</th>
                    <th scope="col">Account</th>
                    <th scope="col">Date</th>
                    <th scope="col">Ledger status</th>
                    <th className="amount-heading" scope="col">Amount</th>
                    <th scope="col"><span className="sr-only">Actions</span></th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <LoadingRows />
                  ) : visibleTransactions.length ? (
                    visibleTransactions.map((transaction) => (
                      <TransactionRow
                        account={accountById.get(transaction.accountId)}
                        key={transaction.id}
                        onEdit={() => setModal({ type: "transaction", transaction })}
                        onRemove={() => void removeTransaction(transaction)}
                        transaction={transaction}
                      />
                    ))
                  ) : (
                    <tr>
                      <td className="empty-table-cell" colSpan={6}>
                        <EmptyState
                          hasSearch={Boolean(search || directionFilter !== "ALL")}
                          hasTransactions={transactions.length > 0}
                          hasAccounts={accounts.length > 0}
                          onAddAccount={() => setModal({ type: "account" })}
                          onAddTransaction={() => setModal({ type: "transaction" })}
                          onReset={() => {
                            setSearch("");
                            setDirectionFilter("ALL");
                            setActiveAccount("all");
                          }}
                        />
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            {!loading && visibleTransactions.length > 0 && (
              <div className="table-footer">
                <span>Showing all {visibleTransactions.length} transactions</span>
                <span className="ledger-note">
                  <BadgeCheck size={14} /> Recorded in your ledger
                </span>
              </div>
            )}
          </section>

          <AgentsPanel
            onUnauthorized={onSignOut}
            token={session.token}
            transactions={transactions}
          />

          <footer className="dashboard-footer">
            <span>Money matters. Clarity helps.</span>
            <span>
              <ShieldCheck size={14} /> Your financial activity is private
            </span>
          </footer>
        </div>
      </main>

      {modal?.type === "transaction" && (
        <TransactionModal
          accounts={accounts}
          busy={saving}
          onClose={() => {
            if (!saving) setModal(null);
          }}
          onSave={(input) => saveTransaction(input, modal.transaction)}
          transaction={modal.transaction}
        />
      )}
      {modal?.type === "account" && (
        <AccountModal
          busy={saving}
          onClose={() => {
            if (!saving) setModal(null);
          }}
          onSave={addAccount}
        />
      )}
    </div>
  );
}

function MetricCard({
  icon,
  label,
  amount,
  currency,
  loading,
  accent,
  caption,
  count = false,
}: {
  icon: ReactNode;
  label: string;
  amount: number;
  currency: string;
  loading: boolean;
  accent: "green" | "orange" | "lavender";
  caption: string;
  count?: boolean;
}) {
  return (
    <article className="metric-card">
      <div className="metric-top">
        <span className={`metric-icon metric-icon-${accent}`}>{icon}</span>
        <span className="metric-period">THIS MONTH</span>
      </div>
      <span className="metric-label">{label}</span>
      <strong className="metric-value">
        {loading ? "—" : count ? amount : formatMoney(amount, currency)}
      </strong>
      <span className="metric-caption">{caption}</span>
    </article>
  );
}

function TransactionRow({
  transaction,
  account,
  onEdit,
  onRemove,
}: {
  transaction: Transaction;
  account?: Account;
  onEdit: () => void;
  onRemove: () => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const isCredit = transaction.direction === "CREDIT";
  const title = transaction.description?.trim() || (isCredit ? "Money received" : "Transaction");
  return (
    <tr>
      <td>
        <div className="transaction-main-cell">
          <span className={`transaction-type-icon${isCredit ? " type-icon-credit" : ""}`}>
            {isCredit ? <ArrowDownLeft size={17} /> : <ArrowUpRight size={17} />}
          </span>
          <span className="transaction-title-copy">
            <strong>{title}</strong>
            <small>{isCredit ? "Credit" : "Debit"} · {transaction.currency}</small>
          </span>
        </div>
      </td>
      <td>
        <span className="account-cell">
          <CreditCard size={15} />
          {account?.name ?? "Account"}
        </span>
      </td>
      <td>
        <span className="date-cell">
          {new Date(transaction.occurredAt).toLocaleDateString(undefined, {
            month: "short",
            day: "numeric",
            year: "numeric",
          })}
        </span>
      </td>
      <td>
        <span className="recorded-status">
          <span />
          Recorded
        </span>
      </td>
      <td className={`amount-cell${isCredit ? " amount-credit" : ""}`}>
        {isCredit ? "+" : "−"}
        {formatMoney(Number(transaction.amount), transaction.currency)}
      </td>
      <td className="row-actions-cell">
        <div className="row-action-wrap">
          <button
            aria-expanded={menuOpen}
            aria-label={`Actions for ${title}`}
            className="icon-button row-action-trigger"
            onClick={() => setMenuOpen(!menuOpen)}
            type="button"
          >
            <Ellipsis size={19} />
          </button>
          {menuOpen && (
            <>
              <button
                aria-label="Close transaction actions"
                className="menu-dismiss"
                onClick={() => setMenuOpen(false)}
                type="button"
              />
              <div className="row-action-menu">
                <button
                  onClick={() => {
                    setMenuOpen(false);
                    onEdit();
                  }}
                  type="button"
                >
                  Edit transaction
                </button>
                <button
                  className="danger-menu-item"
                  onClick={() => {
                    setMenuOpen(false);
                    onRemove();
                  }}
                  type="button"
                >
                  Archive
                </button>
              </div>
            </>
          )}
        </div>
      </td>
    </tr>
  );
}

function LoadingRows() {
  return (
    <>
      {[0, 1, 2, 3].map((row) => (
        <tr aria-hidden="true" className="skeleton-row" key={row}>
          <td><span className="skeleton skeleton-wide" /></td>
          <td><span className="skeleton skeleton-mid" /></td>
          <td><span className="skeleton skeleton-small" /></td>
          <td><span className="skeleton skeleton-small" /></td>
          <td><span className="skeleton skeleton-mid" /></td>
          <td />
        </tr>
      ))}
    </>
  );
}

function EmptyState({
  hasSearch,
  hasTransactions,
  hasAccounts,
  onAddAccount,
  onAddTransaction,
  onReset,
}: {
  hasSearch: boolean;
  hasTransactions: boolean;
  hasAccounts: boolean;
  onAddAccount: () => void;
  onAddTransaction: () => void;
  onReset: () => void;
}) {
  if (hasSearch) {
    return (
      <div className="empty-state empty-state-small">
        <span className="empty-icon"><Search size={21} /></span>
        <strong>No transactions found</strong>
        <span>Try another search or filter.</span>
        <button className="text-button" onClick={onReset} type="button">Clear filters</button>
      </div>
    );
  }
  return (
    <div className="empty-state">
      <span className="empty-icon">{hasAccounts ? <ArrowLeftRight size={22} /> : <Landmark size={22} />}</span>
      <strong>{hasTransactions ? "Nothing in this view" : "Your story starts here"}</strong>
      <span>
        {hasTransactions
          ? "There isn’t any activity in this account yet."
          : hasAccounts
            ? "Add a transaction to start building your history."
            : "Create an account first, then your activity will be right here."}
      </span>
      {hasTransactions ? (
        <button className="text-button" onClick={onReset} type="button">View all accounts</button>
      ) : (
        <button
          className="button button-primary empty-action"
          onClick={hasAccounts ? onAddTransaction : onAddAccount}
          type="button"
        >
          <Plus size={16} />
          {hasAccounts ? "Add your first transaction" : "Create your first account"}
        </button>
      )}
    </div>
  );
}

function TransactionModal({
  accounts,
  transaction,
  busy,
  onClose,
  onSave,
}: {
  accounts: Account[];
  transaction?: Transaction;
  busy: boolean;
  onClose: () => void;
  onSave: (input: TransactionInput) => Promise<void>;
}) {
  const [accountId, setAccountId] = useState(
    transaction?.accountId ?? accounts[0]?.id ?? "",
  );
  const [direction, setDirection] = useState<Direction>(
    transaction?.direction ?? "DEBIT",
  );
  const [amount, setAmount] = useState(
    transaction ? String(transaction.amount) : "",
  );
  const [description, setDescription] = useState(transaction?.description ?? "");
  const [occurredAt, setOccurredAt] = useState(
    transaction ? toLocalDateTime(transaction.occurredAt) : toLocalDateTime(new Date().toISOString()),
  );
  const [error, setError] = useState("");
  const account = accounts.find((item) => item.id === accountId);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const parsedAmount = Number(amount);
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0 || !/^\d{1,17}(\.\d{1,2})?$/.test(amount)) {
      setError("Enter an amount greater than zero with up to 2 decimal places.");
      return;
    }
    const occurred = new Date(occurredAt);
    if (Number.isNaN(occurred.getTime()) || occurred.getTime() > Date.now()) {
      setError("Choose a valid date and time that is not in the future.");
      return;
    }
    if (!account) {
      setError("Choose an account for this transaction.");
      return;
    }
    try {
      await onSave({
        accountId,
        amount: parsedAmount,
        currency: account.currency,
        direction,
        occurredAt: occurred.toISOString(),
        description: description.trim(),
      });
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not save your transaction.");
    }
  }

  return (
    <Modal onClose={onClose}>
      <div className="modal-heading">
        <span className="modal-icon"><ArrowLeftRight size={20} /></span>
        <div>
          <span className="panel-kicker">{transaction ? "UPDATE YOUR RECORD" : "ADD TO YOUR LEDGER"}</span>
          <h2>{transaction ? "Edit transaction" : "New transaction"}</h2>
          <p>Keep your financial history clear and up to date.</p>
        </div>
        <button aria-label="Close dialog" className="icon-button modal-close" onClick={onClose} type="button"><X size={19} /></button>
      </div>
      <form className="modal-form" onSubmit={submit}>
        <fieldset className="direction-picker">
          <legend>Transaction type</legend>
          <button
            aria-pressed={direction === "DEBIT"}
            className={direction === "DEBIT" ? "direction-option direction-selected" : "direction-option"}
            onClick={() => setDirection("DEBIT")}
            type="button"
          >
            <ArrowUpRight size={17} />
            <span>Money out</span>
          </button>
          <button
            aria-pressed={direction === "CREDIT"}
            className={direction === "CREDIT" ? "direction-option direction-selected direction-selected-credit" : "direction-option"}
            onClick={() => setDirection("CREDIT")}
            type="button"
          >
            <ArrowDownLeft size={17} />
            <span>Money in</span>
          </button>
        </fieldset>
        <label className="field-label" htmlFor="transaction-amount">Amount</label>
        <div className="amount-input">
          <span>{account?.currency ?? "USD"}</span>
          <input
            autoFocus
            id="transaction-amount"
            inputMode="decimal"
            max="99999999999999999.99"
            min="0.01"
            onChange={(event) => setAmount(event.target.value)}
            placeholder="0.00"
            required
            step="0.01"
            type="number"
            value={amount}
          />
        </div>
        <label className="field-label" htmlFor="transaction-account">Account</label>
        <div className="select-shell">
          <select
            id="transaction-account"
            onChange={(event) => setAccountId(event.target.value)}
            required
            value={accountId}
          >
            <option disabled value="">Choose an account</option>
            {accounts.map((item) => <option key={item.id} value={item.id}>{item.name} · {item.currency}</option>)}
          </select>
          <ChevronDown size={16} />
        </div>
        <label className="field-label" htmlFor="transaction-description">Description <span className="optional-label">Optional</span></label>
        <input
          className="plain-input"
          id="transaction-description"
          maxLength={500}
          onChange={(event) => setDescription(event.target.value)}
          placeholder="e.g. Monthly rent"
          type="text"
          value={description}
        />
        <label className="field-label" htmlFor="transaction-date">Date and time</label>
        <input
          className="plain-input"
          id="transaction-date"
          max={toLocalDateTime(new Date().toISOString())}
          onChange={(event) => setOccurredAt(event.target.value)}
          required
          type="datetime-local"
          value={occurredAt}
        />
        {error && <div className="form-error" role="alert">{error}</div>}
        <div className="modal-footer">
          <span className="modal-secure-note"><ShieldCheck size={15} /> Saved to your private ledger</span>
          <button className="button button-quiet" onClick={onClose} type="button">Cancel</button>
          <button className="button button-primary" disabled={busy} type="submit">
            {busy ? "Saving…" : transaction ? "Save changes" : "Add transaction"}
            {!busy && <ArrowRight size={16} />}
          </button>
        </div>
      </form>
    </Modal>
  );
}

function AccountModal({
  busy,
  onClose,
  onSave,
}: {
  busy: boolean;
  onClose: () => void;
  onSave: (name: string, currency: string) => Promise<void>;
}) {
  const [name, setName] = useState("");
  const [currency, setCurrency] = useState("USD");
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    try {
      await onSave(name.trim(), currency);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not create your account.");
    }
  }

  return (
    <Modal onClose={onClose}>
      <div className="modal-heading">
        <span className="modal-icon"><Landmark size={20} /></span>
        <div>
          <span className="panel-kicker">A PLACE FOR YOUR ACTIVITY</span>
          <h2>Create an account</h2>
          <p>Add an account to start recording transactions.</p>
        </div>
        <button aria-label="Close dialog" className="icon-button modal-close" onClick={onClose} type="button"><X size={19} /></button>
      </div>
      <form className="modal-form account-form" onSubmit={submit}>
        <label className="field-label" htmlFor="account-name">Account name</label>
        <input
          autoFocus
          className="plain-input"
          id="account-name"
          maxLength={100}
          onChange={(event) => setName(event.target.value)}
          placeholder="e.g. Everyday checking"
          required
          type="text"
          value={name}
        />
        <label className="field-label" htmlFor="account-currency">Currency</label>
        <div className="select-shell">
          <select id="account-currency" onChange={(event) => setCurrency(event.target.value)} value={currency}>
            <option value="USD">USD · US Dollar</option>
            <option value="CAD">CAD · Canadian Dollar</option>
            <option value="EUR">EUR · Euro</option>
            <option value="GBP">GBP · British Pound</option>
            <option value="AUD">AUD · Australian Dollar</option>
            <option value="JPY">JPY · Japanese Yen</option>
            <option value="CHF">CHF · Swiss Franc</option>
            <option value="NZD">NZD · New Zealand Dollar</option>
          </select>
          <ChevronDown size={16} />
        </div>
        {error && <div className="form-error" role="alert">{error}</div>}
        <div className="modal-footer">
          <span className="modal-secure-note"><ShieldCheck size={15} /> Private to you</span>
          <button className="button button-quiet" onClick={onClose} type="button">Cancel</button>
          <button className="button button-primary" disabled={busy} type="submit">
            {busy ? "Creating…" : "Create account"}
            {!busy && <ArrowRight size={16} />}
          </button>
        </div>
      </form>
    </Modal>
  );
}

function Modal({
  children,
  onClose,
}: {
  children: ReactNode;
  onClose: () => void;
}) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section aria-modal="true" className="modal-card" role="dialog">
        {children}
      </section>
    </div>
  );
}

function initials(email: string): string {
  const name = email.split("@")[0] ?? "";
  const parts = name.split(/[._-]/).filter(Boolean);
  return `${parts[0]?.[0] ?? name[0] ?? "U"}${parts[1]?.[0] ?? ""}`.toUpperCase();
}

function formatMoney(value: number, currency: string): string {
  return new Intl.NumberFormat(undefined, {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(value);
}

function toLocalDateTime(iso: string): string {
  const date = new Date(iso);
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 16);
}

export default App;
