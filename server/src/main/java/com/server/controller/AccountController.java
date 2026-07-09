package com.server.controller;

import com.server.dto.response.AccountResponse;
import com.server.dto.response.ApiResponse;
import com.server.service.AccountService;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/v1/admin/account")
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
public class AccountController {
    final AccountService accountService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<AccountResponse>>> getAllAccount() {
        List<AccountResponse> data = accountService.getAllAccount();

        return ResponseEntity.ok(
                ApiResponse.<List<AccountResponse>>builder()
                        .success(true)
                        .code("GET_ALL_ACCOUNTS_SUCCESS")
                        .message("Lấy danh sách tài khoản thành công")
                        .data(data)
                        .build()
        );
    }

    @PostMapping("remove")
    public ResponseEntity<ApiResponse<Void>> removeAccount(
            @RequestBody String userId
    ) {
        accountService.removeAccount(userId);
        return ResponseEntity.ok(
                ApiResponse.<Void>builder()
                        .success(true)
                        .code("REMOVE_ACCOUNTS_SUCCESS")
                        .message("Xóa tài khoản thành công")
                        .data(null)
                        .build()
        );
    }
}
