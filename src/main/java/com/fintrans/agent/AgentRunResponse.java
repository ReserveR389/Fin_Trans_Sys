package com.fintrans.agent;

import java.time.Instant;
import java.util.List;

public record AgentRunResponse(
        String agent,
        String agentName,
        String summary,
        List<AgentFinding> findings,
        int transactionCount,
        List<CurrencyTotals> totals,
        Instant generatedAt) {}
