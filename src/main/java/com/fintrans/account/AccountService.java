package com.fintrans.account;

import com.fintrans.common.ResourceNotFoundException;
import com.fintrans.user.User;
import com.fintrans.user.UserRepository;
import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AccountService {
    private final AccountRepository accountRepository;
    private final UserRepository userRepository;

    public AccountService(AccountRepository accountRepository, UserRepository userRepository) {
        this.accountRepository = accountRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public AccountResponse create(String email, AccountRequest request) {
        User owner = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return AccountResponse.from(accountRepository.save(new Account(owner, request.name(), request.currency())));
    }

    @Transactional(readOnly = true)
    public List<AccountResponse> list(String email) {
        return accountRepository.findAllByOwner_EmailOrderByCreatedAtDesc(email).stream()
                .map(AccountResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public AccountResponse get(String email, UUID id) {
        return AccountResponse.from(findOwnedAccount(email, id));
    }

    @Transactional
    public AccountResponse update(String email, UUID id, AccountRequest request) {
        Account account = findOwnedAccount(email, id);
        if (account.isArchived()) {
            throw new IllegalStateException("Archived accounts cannot be updated");
        }
        if (!account.getCurrency().equals(request.currency())) {
            throw new IllegalStateException("Account currency cannot be changed");
        }
        account.update(request.name(), request.currency());
        return AccountResponse.from(account);
    }

    @Transactional
    public void archive(String email, UUID id) {
        findOwnedAccount(email, id).archive();
    }

    Account findOwnedAccount(String email, UUID id) {
        return accountRepository.findByIdAndOwner_Email(id, email)
                .orElseThrow(() -> new ResourceNotFoundException("Account not found"));
    }
}
