package com.fintrans.agent;

import java.net.http.HttpClient;
import java.time.Duration;
import java.util.List;
import java.util.Map;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientResponseException;

@Component
public class AnthropicAgentClient {
    private static final Logger logger = LoggerFactory.getLogger(AnthropicAgentClient.class);
    private static final String API_VERSION = "2023-06-01";

    private final RestClient restClient;
    private final String apiKey;
    private final String model;

    public AnthropicAgentClient(
            RestClient.Builder builder,
            @Value("${app.agents.anthropic.api-key:}") String apiKey,
            @Value("${app.agents.anthropic.model:claude-sonnet-4-5-20250929}") String model) {
        var httpClient = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(10)).build();
        var requestFactory = new JdkClientHttpRequestFactory(httpClient);
        requestFactory.setReadTimeout(Duration.ofSeconds(60));
        this.restClient = builder
                .baseUrl("https://api.anthropic.com")
                .requestFactory(requestFactory)
                .build();
        this.apiKey = apiKey;
        this.model = model;
    }

    public boolean isConfigured() {
        return !apiKey.isBlank() && !model.isBlank();
    }

    public String complete(String systemPrompt, String transactionData) {
        if (!isConfigured()) {
            throw new AgentNotConfiguredException();
        }

        Map<String, Object> request = Map.of(
                "model", model,
                "max_tokens", 1400,
                "system", systemPrompt,
                "messages", List.of(Map.of("role", "user", "content", transactionData)));
        try {
            var response = restClient.post()
                    .uri("/v1/messages")
                    .contentType(MediaType.APPLICATION_JSON)
                    .header("x-api-key", apiKey)
                    .header("anthropic-version", API_VERSION)
                    .body(request)
                    .retrieve()
                    .body(com.fasterxml.jackson.databind.JsonNode.class);
            if (response == null || !response.path("content").isArray()) {
                throw new AgentProviderException("Anthropic returned an invalid response.");
            }
            for (var block : response.path("content")) {
                if ("text".equals(block.path("type").asText()) && block.path("text").isTextual()) {
                    return block.path("text").asText();
                }
            }
            throw new AgentProviderException("Anthropic returned no analysis text.");
        } catch (RestClientResponseException exception) {
            logger.warn("Anthropic agent request failed with HTTP status {}", exception.getStatusCode().value());
            throw new AgentProviderException("Anthropic could not complete the analysis.");
        } catch (ResourceAccessException exception) {
            logger.warn("Anthropic agent request could not reach the provider");
            throw new AgentProviderException("Anthropic is temporarily unreachable.");
        }
    }
}
