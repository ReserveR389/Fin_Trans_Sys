package com.fintrans.agent;

import java.math.BigDecimal;

public record CurrencyTotals(String currency, long transactionCount, BigDecimal credits, BigDecimal debits) {}
