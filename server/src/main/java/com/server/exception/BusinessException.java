package com.server.exception;

import lombok.Getter;
import org.springframework.http.HttpStatus;

@Getter
public class BusinessException extends RuntimeException {
    private final String code;
    private final Object data;
    private final HttpStatus status;

    public BusinessException(ErrorCode errorCode, Object data) {
        this(errorCode, data, errorCode.getStatus());
    }

    public BusinessException(ErrorCode errorCode, Object data, HttpStatus status) {
        super(errorCode.getMessage());
        this.code = errorCode.name();
        this.data = data;
        this.status = status;
    }
}