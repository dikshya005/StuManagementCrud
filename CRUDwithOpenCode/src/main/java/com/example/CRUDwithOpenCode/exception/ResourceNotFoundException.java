package com.example.CRUDwithOpenCode.exception;

/**
 * SRP: This exception only signals "the requested resource does not exist".
 * Turning it into an HTTP 404 response is the GlobalExceptionHandler's job.
 */
public class ResourceNotFoundException extends RuntimeException {

    public ResourceNotFoundException(String message) {
        super(message);
    }
}
