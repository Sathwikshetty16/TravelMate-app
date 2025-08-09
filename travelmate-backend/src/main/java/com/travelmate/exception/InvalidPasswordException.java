// com/travelmate/exception/InvalidPasswordException.java
package com.travelmate.exception;

public class InvalidPasswordException extends RuntimeException {
    public InvalidPasswordException(String message) {
        super(message);
    }
}