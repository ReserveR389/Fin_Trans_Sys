package com.fintrans.agent;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.fintrans.account.Account;
import com.fintrans.transaction.Direction;
import com.fintrans.transaction.FinancialTransaction;
import com.fintrans.transaction.TransactionRepository;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.Test;

class AgentTransactionLoaderTest {
    @Test
    void loadsOnlyTheOwnerScopedRecentTransactions() {
        TransactionRepository repository = mock(TransactionRepository.class);
        FinancialTransaction transaction = mock(FinancialTransaction.class);
        Account account = mock(Account.class);
        UUID transactionId = UUID.randomUUID();
        UUID accountId = UUID.randomUUID();
        when(repository
                        .findTop250ByAccount_Owner_EmailAndDeletedAtIsNullOrderByOccurredAtDesc("owner@example.com"))
                .thenReturn(List.of(transaction));
        when(transaction.getId()).thenReturn(transactionId);
        when(transaction.getAccount()).thenReturn(account);
        when(account.getId()).thenReturn(accountId);
        when(transaction.getAmount()).thenReturn(new BigDecimal("19.75"));
        when(transaction.getCurrency()).thenReturn("USD");
        when(transaction.getDirection()).thenReturn(Direction.CREDIT);
        when(transaction.getOccurredAt()).thenReturn(Instant.parse("2026-02-01T10:00:00Z"));
        when(transaction.getDescription()).thenReturn("Refund");

        List<AgentTransactionData> result = new AgentTransactionLoader(repository).loadLatest("owner@example.com");

        assertThat(result).containsExactly(new AgentTransactionData(
                transactionId,
                accountId,
                new BigDecimal("19.75"),
                "USD",
                "CREDIT",
                Instant.parse("2026-02-01T10:00:00Z"),
                "Refund"));
        verify(repository)
                .findTop250ByAccount_Owner_EmailAndDeletedAtIsNullOrderByOccurredAtDesc("owner@example.com");
    }
}
