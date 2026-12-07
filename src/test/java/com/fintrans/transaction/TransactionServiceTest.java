package com.fintrans.transaction;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.fintrans.account.Account;
import com.fintrans.account.AccountRepository;
import com.fintrans.common.ResourceNotFoundException;
import com.fintrans.user.User;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

class TransactionServiceTest {
    private TransactionRepository transactionRepository;
    private AccountRepository accountRepository;
    private TransactionService transactionService;

    @BeforeEach
    void setUp() {
        transactionRepository = org.mockito.Mockito.mock(TransactionRepository.class);
        accountRepository = org.mockito.Mockito.mock(AccountRepository.class);
        transactionService = new TransactionService(transactionRepository, accountRepository);
    }

    @Test
    void updateChangesTransactionAccountWhenRequested() {
        String email = "owner@example.com";
        UUID transactionId = UUID.randomUUID();
        UUID oldAccountId = UUID.randomUUID();
        UUID newAccountId = UUID.randomUUID();
        Account oldAccount = new Account(new User(email, "hash"), "Old", "USD");
        Account newAccount = new Account(new User(email, "hash"), "New", "USD");
        FinancialTransaction transaction = new FinancialTransaction(
                oldAccount, new BigDecimal("10.00"), "USD", Direction.DEBIT, Instant.parse("2025-01-01T00:00:00Z"),
                null);
        when(transactionRepository.findByIdAndAccount_Owner_EmailAndDeletedAtIsNull(transactionId, email))
                .thenReturn(Optional.of(transaction));
        when(accountRepository.findByIdAndOwner_Email(newAccountId, email)).thenReturn(Optional.of(newAccount));

        transactionService.update(email, transactionId, new TransactionRequest(
                newAccountId, new BigDecimal("15.00"), "USD", Direction.CREDIT,
                Instant.parse("2025-01-02T00:00:00Z"), "Updated"));

        assertThat(transaction.getAccount()).isSameAs(newAccount);
        assertThat(transaction.getAmount()).isEqualByComparingTo("15.00");
    }

    @Test
    void updateRejectsTransactionWhenTheAccountIsNotOwned() {
        String email = "owner@example.com";
        UUID transactionId = UUID.randomUUID();
        when(transactionRepository.findByIdAndAccount_Owner_EmailAndDeletedAtIsNull(transactionId, email))
                .thenReturn(Optional.empty());

        assertThatThrownBy(() -> transactionService.update(email, transactionId, new TransactionRequest(
                        UUID.randomUUID(), new BigDecimal("15.00"), "USD", Direction.CREDIT,
                        Instant.parse("2025-01-02T00:00:00Z"), "Updated")))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessage("Transaction not found");
        verify(transactionRepository).findByIdAndAccount_Owner_EmailAndDeletedAtIsNull(transactionId, email);
    }
}
