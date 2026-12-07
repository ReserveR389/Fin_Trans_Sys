package com.fintrans.agent;

import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/agents")
public class AgentController {
    private final AgentService agentService;

    public AgentController(AgentService agentService) {
        this.agentService = agentService;
    }

    @GetMapping("/status")
    public AgentStatus status() {
        return agentService.status();
    }

    @PostMapping("/{agentKey}/run")
    public AgentRunResponse run(Authentication authentication, @PathVariable String agentKey) {
        return agentService.run(authentication.getName(), AgentType.fromKey(agentKey));
    }
}
