package com.fintrans.account;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AccountRepository extends JpaRepository<Account, UUID> {
    List<Account> findAllByOwner_EmailOrderByCreatedAtDesc(String email);

    Optional<Account> findByIdAndOwner_Email(UUID id, String email);
}
