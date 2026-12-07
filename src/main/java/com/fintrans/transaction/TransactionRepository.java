package com.fintrans.transaction;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TransactionRepository extends JpaRepository<FinancialTransaction, UUID> {
    List<FinancialTransaction> findAllByAccount_Owner_EmailAndDeletedAtIsNullOrderByOccurredAtDesc(String email);

    @EntityGraph(attributePaths = "account")
    List<FinancialTransaction> findTop250ByAccount_Owner_EmailAndDeletedAtIsNullOrderByOccurredAtDesc(String email);

    Optional<FinancialTransaction> findByIdAndAccount_Owner_EmailAndDeletedAtIsNull(UUID id, String email);
}
