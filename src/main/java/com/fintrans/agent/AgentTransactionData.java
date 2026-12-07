package com.fintrans.agent;

import com.fintrans.transaction.FinancialTransaction;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

record AgentTransactionData(
        UUID id,
        UUID accountId,
        BigDecimal amount,
        String currency,
        String direction,
        Instant occurredAt,
        String description) {
    static AgentTransactionData from(FinancialTransaction transaction) {
        return new AgentTransactionData(
                transaction.getId(),
                transaction.getAccount().getId(),
                transaction.getAmount(),
                transaction.getCurrency(),
                transaction.getDirection().name(),
                transaction.getOccurredAt(),
                transaction.getDescription());
    }
}
