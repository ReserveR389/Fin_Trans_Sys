package com.fintrans.agent;

import java.util.List;
import java.util.UUID;

public record AgentFinding(String title, String detail, String severity, List<UUID> transactionIds) {}
