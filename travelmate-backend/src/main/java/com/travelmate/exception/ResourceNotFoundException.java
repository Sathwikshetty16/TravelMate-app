// src/main/java/com/travelmate/exception/ResourceNotFoundException.java
package com.travelmate.exception;

public class ResourceNotFoundException extends RuntimeException {
    public ResourceNotFoundException(String message) {
        super(message);
    }
}