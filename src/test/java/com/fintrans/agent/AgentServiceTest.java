package com.fintrans.agent;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.fasterxml.jackson.databind.ObjectMapper;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;

class AgentServiceTest {
    private AgentTransactionLoader agentTransactionLoader;
    private AnthropicAgentClient anthropicAgentClient;
    private AgentService agentService;

    @BeforeEach
    void setUp() {
        agentTransactionLoader = mock(AgentTransactionLoader.class);
        anthropicAgentClient = mock(AnthropicAgentClient.class);
        agentService = new AgentService(
                agentTransactionLoader, anthropicAgentClient, new ObjectMapper().findAndRegisterModules());
    }

    @Test
    void runUsesOnlyTheAuthenticatedOwnersLedgerAndDropsUnknownReferences() {
        String email = "owner@example.com";
        UUID transactionId = UUID.randomUUID();
        UUID accountId = UUID.randomUUID();
        when(agentTransactionLoader.loadLatest(email)).thenReturn(List.of(new AgentTransactionData(
                transactionId,
                accountId,
                new BigDecimal("24.50"),
                "USD",
                "DEBIT",
                Instant.parse("2026-01-15T12:30:00Z"),
                "Lunch")));

        when(anthropicAgentClient.complete(anyString(), anyString()))
                .thenReturn("""
                        {"summary":"One purchase to review.","findings":[
                          {"title":"Possible duplicate","detail":"Similar entry nearby.","severity":"MEDIUM",
                           "transactionIds":["%s","%s"]}
                        ]}
                        """.formatted(transactionId, UUID.randomUUID()));

        AgentRunResponse result = agentService.run(email, AgentType.RECONCILIATION);

        assertThat(result.transactionCount()).isEqualTo(1);
        assertThat(result.findings()).singleElement().satisfies(finding -> {
            assertThat(finding.transactionIds()).containsExactly(transactionId);
            assertThat(finding.severity()).isEqualTo("MEDIUM");
        });
        assertThat(result.totals()).singleElement().satisfies(total -> {
            assertThat(total.currency()).isEqualTo("USD");
            assertThat(total.debits()).isEqualByComparingTo("24.50");
            assertThat(total.credits()).isEqualByComparingTo("0");
        });
        verify(agentTransactionLoader).loadLatest(email);
        ArgumentCaptor<String> inputCaptor = ArgumentCaptor.forClass(String.class);
        verify(anthropicAgentClient).complete(anyString(), inputCaptor.capture());
        var sentTransactions = new ObjectMapper().readTree(inputCaptor.getValue());
        assertThat(sentTransactions.isArray()).isTrue();
        assertThat(sentTransactions.size()).isEqualTo(1);
        assertThat(sentTransactions.get(0).path("id").asText()).isEqualTo(transactionId.toString());
        assertThat(sentTransactions.get(0).path("accountId").asText()).isEqualTo(accountId.toString());
        assertThat(sentTransactions.get(0).path("description").asText()).isEqualTo("Lunch");
    }

    @Test
    void runWithNoLedgerEntriesDoesNotCallAnthropic() {
        when(agentTransactionLoader.loadLatest("owner@example.com")).thenReturn(List.of());

        AgentRunResponse result = agentService.run("owner@example.com", AgentType.REPORTING);

        assertThat(result.summary()).contains("no active ledger transactions");
        assertThat(result.findings()).isEmpty();
        verify(agentTransactionLoader).loadLatest("owner@example.com");
        verify(anthropicAgentClient, never()).complete(anyString(), anyString());
    }
}
