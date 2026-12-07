package com.fintrans.agent;

public record AgentStatus(
        String provider,
        boolean configured,
        int maxRecordsPerRun,
        String dataHandlingNotice) {}
