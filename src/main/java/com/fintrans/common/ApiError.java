package com.fintrans.common;

import java.time.Instant;
import java.util.List;

public record ApiError(Instant timestamp, int status, String error, String message, List<FieldIssue> details) {
    public record FieldIssue(String field, String message) {}
}
