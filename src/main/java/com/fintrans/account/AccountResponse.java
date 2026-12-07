package com.fintrans.account;

import java.util.UUID;

public record AccountResponse(UUID id, String name, String currency, boolean archived) {
    public static AccountResponse from(Account account) {
        return new AccountResponse(account.getId(), account.getName(), account.getCurrency(), account.isArchived());
    }
}
