package com.server.exception;

import lombok.Getter;
import org.springframework.http.HttpStatus;

@Getter
public enum ErrorCode {
    // ===== VALIDATION =====
    VALIDATION_ERROR(HttpStatus.BAD_REQUEST, "Validation error"),
    INVALID_QUESTION_FORMAT(HttpStatus.BAD_REQUEST, "Invalid question format"),

    // ===== AUTH / SECURITY =====
    UNAUTHORIZED(HttpStatus.UNAUTHORIZED, "Unauthorized"),
    FORBIDDEN(HttpStatus.FORBIDDEN, "Forbidden"),
    USER_ALREADY_EXISTS(HttpStatus.BAD_REQUEST, "User already exists"),
    USERNAME_ALREADY_EXISTS(HttpStatus.BAD_REQUEST, "Username already exists"),
    BAD_CREDENTIALS(HttpStatus.BAD_REQUEST,    "Email or password is incorrect"),
    INVALID_ROLE(HttpStatus.BAD_REQUEST, "Invalid role"),

    // ==== TOKEN ====
    INVALID_TOKEN(HttpStatus.BAD_REQUEST, "Invalid token"),

    USER_NOT_FOUND(HttpStatus.NOT_FOUND, "User not found"),

    INTERNAL_SERVER_ERROR(HttpStatus.INTERNAL_SERVER_ERROR, "Internal server error"),

    // ==== PRODUCT ====
    PRODUCT_NOT_FOUND(HttpStatus.NOT_FOUND, "Product not found"),
    CART_QUANTITY_INVALID(HttpStatus.BAD_REQUEST, "Quantity must be greater than 0"),
    CART_QUANTITY_EXCEEDS_STOCK(HttpStatus.BAD_REQUEST, "Requested quantity exceeds available stock"),
    OUT_OF_STOCK(HttpStatus.CONFLICT, "Some items are out of stock"),
    UPLOAD_IMAGE_FAILED(HttpStatus.INTERNAL_SERVER_ERROR, "Upload image failed"),
    INVALID_PRODUCT_STATUS(HttpStatus.BAD_REQUEST, "Invalid product status"),
    EMPTY_KEYWORD(HttpStatus.BAD_REQUEST, "Empty keyword"),



    ;


    private final HttpStatus status;
    private final String message;

    ErrorCode(HttpStatus status, String message) {
        this.status = status;
        this.message = message;
    }
}
