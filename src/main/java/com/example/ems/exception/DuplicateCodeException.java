package com.example.ems.exception;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ResponseStatus;

/**
 * Custom exception thrown when trying to create/update an employee with a code that already exists.
 */
@ResponseStatus(HttpStatus.BAD_REQUEST)
public class DuplicateCodeException extends RuntimeException {
    
    public DuplicateCodeException(String message) {
        super(message);
    }
}
