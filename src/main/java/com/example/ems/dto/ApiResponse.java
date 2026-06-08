package com.example.ems.dto;

import java.time.LocalDateTime;

/**
 * Standard API response wrapper to enforce a clean and consistent JSON structure for REST endpoints.
 * Uses standard Java getters/setters and avoids generic constructor type erasure conflicts.
 * @param <T> Type of the response payload data
 */
public class ApiResponse<T> {

    private boolean success;
    private String message;
    private T data;
    private Object errors;
    private LocalDateTime timestamp;

    // Default Constructor
    public ApiResponse() {
        this.timestamp = LocalDateTime.now();
    }

    // Single master constructor to avoid generic type erasure name clashes
    private ApiResponse(boolean success, String message, T data, Object errors) {
        this();
        this.success = success;
        this.message = message;
        this.data = data;
        this.errors = errors;
    }

    // Getters and Setters
    public boolean isSuccess() {
        return success;
    }

    public void setSuccess(boolean success) {
        this.success = success;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }

    public T getData() {
        return data;
    }

    public void setData(T data) {
        this.data = data;
    }

    public Object getErrors() {
        return errors;
    }

    public void setErrors(Object errors) {
        this.errors = errors;
    }

    public LocalDateTime getTimestamp() {
        return timestamp;
    }

    public void setTimestamp(LocalDateTime timestamp) {
        this.timestamp = timestamp;
    }

    // Static Factory Methods

    /**
     * Quick factory method for successful responses with payload data.
     */
    public static <T> ApiResponse<T> success(String message, T data) {
        return new ApiResponse<>(true, message, data, null);
    }

    /**
     * Quick factory method for successful responses without payloads.
     */
    public static <T> ApiResponse<T> success(String message) {
        return new ApiResponse<>(true, message, null, null);
    }

    /**
     * Quick factory method for error responses with detailed validation mappings.
     */
    public static <T> ApiResponse<T> error(String message, Object errors) {
        return new ApiResponse<>(false, message, null, errors);
    }

    /**
     * Quick factory method for simple error messages.
     */
    public static <T> ApiResponse<T> error(String message) {
        return new ApiResponse<>(false, message, null, null);
    }
}
