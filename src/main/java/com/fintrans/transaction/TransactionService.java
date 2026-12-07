package com.fintrans.transaction;

import com.fintrans.account.Account;
import com.fintrans.account.AccountRepository;
import com.fintrans.common.ResourceNotFoundException;
import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class TransactionService {
    private final TransactionRepository transactionRepository;
    private final AccountRepository accountRepository;

    public TransactionService(TransactionRepository transactionRepository, AccountRepository accountRepository) {
        this.transactionRepository = transactionRepository;
        this.accountRepository = accountRepository;
    }

    @Transactional
    public TransactionResponse create(String email, TransactionRequest request) {
        Account account = findActiveOwnedAccount(email, request.accountId());
        validateCurrency(account, request);
        FinancialTransaction transaction = new FinancialTransaction(
                account, request.amount(), request.currency(), request.direction(), request.occurredAt(),
                request.description());
        return TransactionResponse.from(transactionRepository.save(transaction));
    }

    @Transactional(readOnly = true)
    public List<TransactionResponse> list(String email) {
        return transactionRepository
                .findAllByAccount_Owner_EmailAndDeletedAtIsNullOrderByOccurredAtDesc(email).stream()
                .map(TransactionResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public TransactionResponse get(String email, UUID id) {
        return TransactionResponse.from(findOwnedTransaction(email, id));
    }

    @Transactional
    public TransactionResponse update(String email, UUID id, TransactionRequest request) {
        FinancialTransaction transaction = findOwnedTransaction(email, id);
        Account account = findActiveOwnedAccount(email, request.accountId());
        validateCurrency(account, request);
        transaction.update(
                account, request.amount(), request.currency(), request.direction(), request.occurredAt(),
                request.description());
        return TransactionResponse.from(transaction);
    }

    @Transactional
    public void delete(String email, UUID id) {
        findOwnedTransaction(email, id).softDelete();
    }

    private Account findActiveOwnedAccount(String email, UUID id) {
        Account account = accountRepository.findByIdAndOwner_Email(id, email)
                .orElseThrow(() -> new ResourceNotFoundException("Account not found"));
        if (account.isArchived()) {
            throw new IllegalArgumentException("Transactions cannot be added to an archived account");
        }
        return account;
    }

    private FinancialTransaction findOwnedTransaction(String email, UUID id) {
        return transactionRepository.findByIdAndAccount_Owner_EmailAndDeletedAtIsNull(id, email)
                .orElseThrow(() -> new ResourceNotFoundException("Transaction not found"));
    }

    private void validateCurrency(Account account, TransactionRequest request) {
        if (!account.getCurrency().equals(request.currency())) {
            throw new IllegalArgumentException("Transaction currency must match the account currency");
        }
    }
}
