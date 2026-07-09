package com.server.service;

import com.server.configuration.VnpayProperties;
import com.server.entity.AuctionOrder;
import com.server.entity.Order;
import com.server.utils.VnpayUtils;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.Map;
import java.util.TreeMap;

@Slf4j
@Service
@RequiredArgsConstructor
public class VnpayService {

    private final VnpayProperties vnpayProperties;

    public String createPaymentUrl(Order order, String clientIp) {

//        System.out.println("========== VNPAY CONFIG ==========");
//        System.out.println("PayUrl      = " + vnpayProperties.getPayUrl());
//        System.out.println("TmnCode     = " + vnpayProperties.getTmnCode());
//        System.out.println("ReturnUrl   = " + vnpayProperties.getReturnUrl());
//        System.out.println("ClientIp    = " + clientIp);
//        System.out.println("==================================");

        ZoneId vietnamZone = ZoneId.of("Asia/Ho_Chi_Minh");
        LocalDateTime now = LocalDateTime.now(vietnamZone);

        String createDate = now.format(DateTimeFormatter.ofPattern("yyyyMMddHHmmss"));
        String expireDate = now.plusMinutes(15)
                .format(DateTimeFormatter.ofPattern("yyyyMMddHHmmss"));

        String txnRef = order.getVnpTxnRef();
        log.info("ORDER TXN REF = " + order.getVnpTxnRef());
        log.info("USING TXN REF = " + txnRef);


        long amount = Math.round(order.getTotalAmount()) * 100;

        Map<String, String> params = new TreeMap<>();

        params.put("vnp_Version", "2.1.0");
        params.put("vnp_Command", "pay");
        params.put("vnp_TmnCode", vnpayProperties.getTmnCode());
        params.put("vnp_Amount", String.valueOf(amount));
        params.put("vnp_CurrCode", "VND");
        params.put("vnp_TxnRef", txnRef);
        params.put("vnp_OrderInfo", "Thanh toan don hang " + txnRef);
        params.put("vnp_OrderType", "other");
        params.put("vnp_Locale", "vn");
        params.put("vnp_ReturnUrl", vnpayProperties.getReturnUrl());
        params.put("vnp_IpAddr", clientIp);
        params.put("vnp_CreateDate", createDate);
        params.put("vnp_ExpireDate", expireDate);

//        System.out.println("========== VNPAY PARAMS ==========");
//        params.forEach((k, v) -> System.out.println(k + " = " + v));
//        System.out.println("==================================");

        String hashData = VnpayUtils.buildQueryString(params);

//        System.out.println("========== HASH DATA ==========");
//        System.out.println(hashData);
//        System.out.println("================================");

        String secureHash = VnpayUtils.hmacSHA512(
                vnpayProperties.getHashSecret(),
                hashData
        );

//        System.out.println("========== SECURE HASH ==========");
//        System.out.println(secureHash);
//        System.out.println("=================================");

        String queryString = VnpayUtils.buildQueryString(params);

        String paymentUrl = vnpayProperties.getPayUrl()
                + "?"
                + queryString
                + "&vnp_SecureHash="
                + secureHash;

        System.out.println("========== VNPAY PAYMENT URL ==========");
        System.out.println(paymentUrl);
        System.out.println("=======================================");

        return paymentUrl;
    }

        public String createPaymentUrl(AuctionOrder order, String clientIp) {

                System.out.println("========== VNPAY CONFIG ==========");
                System.out.println("PayUrl      = " + vnpayProperties.getPayUrl());
                System.out.println("TmnCode     = " + vnpayProperties.getTmnCode());
                System.out.println("ReturnUrl   = " + vnpayProperties.getReturnUrl());
                System.out.println("ClientIp    = " + clientIp);
                System.out.println("==================================");

                ZoneId vietnamZone = ZoneId.of("Asia/Ho_Chi_Minh");
                LocalDateTime now = LocalDateTime.now(vietnamZone);

                String createDate = now.format(DateTimeFormatter.ofPattern("yyyyMMddHHmmss"));
                String expireDate = now.plusMinutes(15)
                                .format(DateTimeFormatter.ofPattern("yyyyMMddHHmmss"));

                String txnRef = order.getVnpTxnRef();
                log.info("AUCTION ORDER TXN REF = {}", txnRef);

                long amount = Math.round(order.getTotalAmount()) * 100;

                Map<String, String> params = new TreeMap<>();

                params.put("vnp_Version", "2.1.0");
                params.put("vnp_Command", "pay");
                params.put("vnp_TmnCode", vnpayProperties.getTmnCode());
                params.put("vnp_Amount", String.valueOf(amount));
                params.put("vnp_CurrCode", "VND");
                params.put("vnp_TxnRef", txnRef);
                params.put("vnp_OrderInfo", "Thanh toan dau gia " + txnRef);
                params.put("vnp_OrderType", "other");
                params.put("vnp_Locale", "vn");
                params.put("vnp_ReturnUrl", vnpayProperties.getReturnUrl());
                params.put("vnp_IpAddr", clientIp);
                params.put("vnp_CreateDate", createDate);
                params.put("vnp_ExpireDate", expireDate);

                String hashData = VnpayUtils.buildQueryString(params);
                String secureHash = VnpayUtils.hmacSHA512(
                                vnpayProperties.getHashSecret(),
                                hashData
                );

                String queryString = VnpayUtils.buildQueryString(params);

                return vnpayProperties.getPayUrl()
                                + "?"
                                + queryString
                                + "&vnp_SecureHash="
                                + secureHash;
        }
}