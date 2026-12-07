package com.fintrans.transaction;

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
@RequestMapping("/api/transactions")
public class TransactionController {
    private final TransactionService transactionService;

    public TransactionController(TransactionService transactionService) {
        this.transactionService = transactionService;
    }

    @PostMapping
    public ResponseEntity<TransactionResponse> create(
            Authentication authentication, @Valid @RequestBody TransactionRequest request) {
        TransactionResponse transaction = transactionService.create(authentication.getName(), request);
        return ResponseEntity.created(URI.create("/api/transactions/" + transaction.id())).body(transaction);
    }

    @GetMapping
    public List<TransactionResponse> list(Authentication authentication) {
        return transactionService.list(authentication.getName());
    }

    @GetMapping("/{id}")
    public TransactionResponse get(Authentication authentication, @PathVariable UUID id) {
        return transactionService.get(authentication.getName(), id);
    }

    @PutMapping("/{id}")
    public TransactionResponse update(
            Authentication authentication,
            @PathVariable UUID id,
            @Valid @RequestBody TransactionRequest request) {
        return transactionService.update(authentication.getName(), id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(Authentication authentication, @PathVariable UUID id) {
        transactionService.delete(authentication.getName(), id);
        return ResponseEntity.noContent().build();
    }
}
