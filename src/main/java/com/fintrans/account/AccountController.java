package com.fintrans.account;

import jakarta.validation.Valid;
import java.net.URI;
import java.util.List;
import java.util.UUID;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/accounts")
public class AccountController {
    private final AccountService accountService;

    public AccountController(AccountService accountService) {
        this.accountService = accountService;
    }

    @PostMapping
    public ResponseEntity<AccountResponse> create(
            Authentication authentication, @Valid @RequestBody AccountRequest request) {
        AccountResponse account = accountService.create(authentication.getName(), request);
        return ResponseEntity.created(URI.create("/api/accounts/" + account.id())).body(account);
    }

    @GetMapping
    public List<AccountResponse> list(Authentication authentication) {
        return accountService.list(authentication.getName());
    }

    @GetMapping("/{id}")
    public AccountResponse get(Authentication authentication, @PathVariable UUID id) {
        return accountService.get(authentication.getName(), id);
    }

    @PutMapping("/{id}")
    public AccountResponse update(
            Authentication authentication, @PathVariable UUID id, @Valid @RequestBody AccountRequest request) {
        return accountService.update(authentication.getName(), id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> archive(Authentication authentication, @PathVariable UUID id) {
        accountService.archive(authentication.getName(), id);
        return ResponseEntity.noContent().build();
    }
}
