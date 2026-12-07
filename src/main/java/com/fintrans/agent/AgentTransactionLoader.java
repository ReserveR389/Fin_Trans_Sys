package com.fintrans.agent;

import com.fintrans.transaction.TransactionRepository;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AgentTransactionLoader {
    private final TransactionRepository transactionRepository;

    public AgentTransactionLoader(TransactionRepository transactionRepository) {
        this.transactionRepository = transactionRepository;
    }

    @Transactional(readOnly = true)
    public List<AgentTransactionData> loadLatest(String email) {
        return transactionRepository
                .findTop250ByAccount_Owner_EmailAndDeletedAtIsNullOrderByOccurredAtDesc(email)
                .stream()
                .map(AgentTransactionData::from)
                .toList();
    }
}
