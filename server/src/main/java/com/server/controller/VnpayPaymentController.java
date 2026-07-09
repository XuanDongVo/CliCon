package com.server.controller;

import com.server.service.VnpayPaymentService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/v1/payments/vnpay")
@RequiredArgsConstructor
public class VnpayPaymentController {

    private final VnpayPaymentService vnpayPaymentService;

    @GetMapping("/return")
    public Map<String, String> handleReturn(@RequestParam Map<String, String> params) {
        return vnpayPaymentService.handleReturn(params);
    }
}