package com.fintrans.agent;

public enum AgentType {
    TRANSACTION_ANALYSIS(
            "transaction-analysis",
            "Transaction analysis",
            "Review the user's ledger for transactions that are unusual relative to this user's own activity. "
                    + "Flag candidates for human review only; never claim fraud or recommend blocking a transaction."),
    RECONCILIATION(
            "reconciliation",
            "Reconciliation",
            "Compare ledger entries to identify exact or likely duplicate records. Consider account, amount, "
                    + "currency, direction, date proximity, and description similarity. This dataset contains "
                    + "ledger entries only, not bank statements; do not claim external reconciliation."),
    REPORTING(
            "reporting",
            "Activity report",
            "Write a concise, factual summary of the activity represented in the ledger. Do not invent totals, "
                    + "causes, trends, or financial advice. Exact totals are calculated separately by the server.");

    private final String key;
    private final String displayName;
    private final String task;

    AgentType(String key, String displayName, String task) {
        this.key = key;
        this.displayName = displayName;
        this.task = task;
    }

    public String key() {
        return key;
    }

    public String displayName() {
        return displayName;
    }

    public String task() {
        return task;
    }

    public static AgentType fromKey(String key) {
        for (AgentType type : values()) {
            if (type.key.equals(key)) {
                return type;
            }
        }
        throw new IllegalArgumentException("Unknown agent");
    }
}
