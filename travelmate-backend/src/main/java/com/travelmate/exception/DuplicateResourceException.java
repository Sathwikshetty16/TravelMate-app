// src/main/java/com/travelmate/exception/DuplicateResourceException.java
package com.travelmate.exception;

public class DuplicateResourceException extends RuntimeException {
    public DuplicateResourceException(String message) {
        super(message);
    }
}