package com.server.service;

import com.server.configuration.VnpayProperties;
import com.server.entity.AuctionOrder;
import com.server.entity.Order;
import com.server.entity.OrderItem;
import com.server.entity.Product;
import com.server.enums.OrderStatus;
import com.server.repository.OrderRepository;
import com.server.repository.ProductRepository;
import com.server.utils.VnpayUtils;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class VnpayPaymentService {

    private final VnpayProperties vnpayProperties;
    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;
    private final CartService cartService;
    private final AuctionOrderService auctionOrderService;


    @Transactional
    public Map<String, String> handleReturn(Map<String, String> params) {
        System.out.println("\n\n========== VNPAY RETURN CALLED ==========");
        params.forEach((k, v) -> System.out.println(k + " = " + v));

        try {
            boolean validSignature = VnpayUtils.verifySignature(
                    params,
                    vnpayProperties.getHashSecret()
            );

            System.out.println("validSignature = " + validSignature);

            if (!validSignature) {
                System.out.println("RETURN INVALID_SIGNATURE");
                return Map.of("status", "INVALID_SIGNATURE", "message", "Chu ky khong hop le");
            }

            String txnRef = params.get("vnp_TxnRef");
            String responseCode = params.get("vnp_ResponseCode");
            String transactionStatus = params.get("vnp_TransactionStatus");

            System.out.println("txnRef = " + txnRef);
            System.out.println("responseCode = " + responseCode);
            System.out.println("transactionStatus = " + transactionStatus);

                Order order = orderRepository.findByVnpTxnRef(txnRef).orElse(null);
                AuctionOrder auctionOrder = order == null ? auctionOrderService.findByTxnRef(txnRef) : null;

                System.out.println("order found = " + (order != null));
                System.out.println("auction order found = " + (auctionOrder != null));

                if (order == null && auctionOrder == null) {
                System.out.println("RETURN ORDER_NOT_FOUND");
                return Map.of(
                        "status", "ORDER_NOT_FOUND",
                        "txnRef", txnRef,
                        "message", "Khong tim thay don hang"
                );
            }

                boolean success = "00".equals(responseCode)
                    && "00".equals(transactionStatus);

                if (order == null) {
                if ("PAID".equals(auctionOrder.getPaymentStatus().name())) {
                    return Map.of(
                        "status", "SUCCESS",
                        "orderId", auctionOrder.getId(),
                        "orderType", "AUCTION",
                        "message", "Don hang dau gia da duoc xac nhan truoc do"
                    );
                }

                if (success) {
                    auctionOrderService.handlePaymentSuccess(
                        auctionOrder,
                        params.get("vnp_TransactionNo"),
                        params.get("vnp_BankCode"),
                        responseCode,
                        transactionStatus,
                        params.get("vnp_PayDate")
                    );
                } else {
                    auctionOrderService.handlePaymentFailure(
                        auctionOrder,
                        params.get("vnp_TransactionNo"),
                        params.get("vnp_BankCode"),
                        responseCode,
                        transactionStatus,
                        params.get("vnp_PayDate")
                    );
                }

                return Map.of(
                    "status", success ? "SUCCESS" : "FAILED",
                    "orderId", auctionOrder.getId(),
                    "orderType", "AUCTION",
                    "txnRef", txnRef,
                    "message", success ? "Thanh toan thanh cong" : "Thanh toan that bai"
                );
                }

            if ("PAID".equals(order.getPaymentStatus())) {
                System.out.println("RETURN ALREADY PAID");
                return Map.of(
                        "status", "SUCCESS",
                        "orderId", order.getId(),
                        "message", "Don hang da duoc xac nhan truoc do"
                );
            }

            System.out.println("success = " + success);

            order.setVnpTransactionNo(params.get("vnp_TransactionNo"));
            order.setVnpBankCode(params.get("vnp_BankCode"));
            order.setVnpResponseCode(responseCode);
            order.setVnpTransactionStatus(transactionStatus);
            order.setVnpPayDate(params.get("vnp_PayDate"));

            if (success) {
                System.out.println("CALL markOrderAsPaid");
                markOrderAsPaid(order);
                cartService.removeItemsForUser(
                        order.getUser().getId(),
                        order.getOrderItems().stream()
                                .map(item -> item.getProduct().getId())
                                .toList()
                );
            } else {
                System.out.println("CALL markOrderAsFailedAndRestoreStock");
                markOrderAsFailedAndRestoreStock(order);
            }

            Order updatedOrder = orderRepository.saveAndFlush(order);

            return Map.of(
                    "status", success ? "SUCCESS" : "FAILED",
                    "orderId", updatedOrder.getId(),
                    "orderType", "NORMAL",
                    "txnRef", txnRef,
                    "message", success ? "Thanh toan thanh cong" : "Thanh toan that bai"
            );
        } catch (Exception e) {
            System.out.println("RETURN EXCEPTION:");
            e.printStackTrace();

            return Map.of(
                    "status", "ERROR",
                    "message", e.getMessage() == null ? "Unknown error" : e.getMessage()
            );
        }
    }

    private void markOrderAsPaid(Order order) {
        order.setPaymentStatus("PAID");
        order.setOrderStatus(OrderStatus.PAID);

        for (OrderItem item : order.getOrderItems()) {
            Product product = item.getProduct();
            product.setTotalSold(product.getTotalSold() + item.getQuantity());
        }

        productRepository.saveAll(
                order.getOrderItems()
                        .stream()
                        .map(OrderItem::getProduct)
                        .toList()
        );
    }

    private void markOrderAsFailedAndRestoreStock(Order order) {
        order.setPaymentStatus("FAILED");
        order.setOrderStatus(OrderStatus.CANCELED);

        for (OrderItem item : order.getOrderItems()) {
            Product product = item.getProduct();
            product.setQuantity(product.getQuantity() + item.getQuantity());
        }

        productRepository.saveAll(
                order.getOrderItems()
                        .stream()
                        .map(OrderItem::getProduct)
                        .toList()
        );
    }

    private Map<String, String> response(String code, String message) {
        return Map.of(
                "RspCode", code,
                "Message", message
        );
    }
}