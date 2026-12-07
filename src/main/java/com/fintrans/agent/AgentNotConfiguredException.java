package com.fintrans.agent;

public class AgentNotConfiguredException extends RuntimeException {
    public AgentNotConfiguredException() {
        super("Anthropic is not configured. Set ANTHROPIC_API_KEY on the backend.");
    }
}
