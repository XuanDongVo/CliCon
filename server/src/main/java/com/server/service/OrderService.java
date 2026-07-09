package com.server.service;

import com.server.dto.request.order.OrderItemRequest;
import com.server.dto.request.order.PlaceOrderRequest;
import com.server.dto.response.order.OrderHistoryItemResponse;
import com.server.dto.response.order.OrderHistoryResponse;
import com.server.dto.response.order.OrderPreviewItemResponse;
import com.server.dto.response.order.OrderPreviewResponse;
import com.server.dto.response.order.OutOfStockItemResponse;
import com.server.dto.response.order.PlaceOrderResponse;
import com.server.entity.Address;
import com.server.entity.Order;
import com.server.entity.OrderItem;
import com.server.entity.Product;
import com.server.entity.User;
import com.server.enums.OrderStatus;
import com.server.exception.BusinessException;
import com.server.exception.ErrorCode;
import com.server.repository.OrderRepository;
import com.server.repository.ProductRepository;
import com.server.repository.UserRepository;
import com.server.utils.JwtUtils;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class OrderService {
    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final CartService cartService;
    private final GHNService ghnService;
    private final VnpayService vnpayService;

    @Transactional
    public PlaceOrderResponse placeOrder(String name, String phone, PlaceOrderRequest request, String clientIp) {
        Map<String, Integer> requestedItems = normalizeItems(request);
        User currentUser = requireCurrentUser();
        String paymentMethod = normalizePaymentMethod(request.paymentMethod());
        boolean codPayment = "COD".equals(paymentMethod);

        PlaceOrderRequest.ShippingAddressRequest shippingAddress = requireShippingAddress(request);

        List<OutOfStockItemResponse> failedItems = new ArrayList<>();
        List<ReservedItem> reservedItems = new ArrayList<>();

        for (Map.Entry<String, Integer> entry : requestedItems.entrySet()) {
            String productId = entry.getKey();
            int quantity = entry.getValue();

            if (quantity <= 0) {
                throw new BusinessException(ErrorCode.VALIDATION_ERROR, null);
            }

            int updated = productRepository.decreaseStock(productId, quantity);

            if (updated == 0) {
                int available = safeCurrentStock(productId);
                failedItems.add(new OutOfStockItemResponse(productId, quantity, available));
                continue;
            }

            Product product = productRepository.findById(productId)
                    .orElseThrow(() -> new BusinessException(ErrorCode.OUT_OF_STOCK, List.of(
                            new OutOfStockItemResponse(productId, quantity, 0)
                    )));

            reservedItems.add(new ReservedItem(product, quantity));
        }

        if (!failedItems.isEmpty()) {
            throw new BusinessException(ErrorCode.OUT_OF_STOCK, failedItems);
        }

        Order order = new Order();
        order.setUser(currentUser);
        order.setOrderStatus(OrderStatus.NOT_PAID);
        order.setPaymentMethod(paymentMethod);
        order.setPaymentStatus("UNPAID");

        List<OrderItem> orderItems = reservedItems.stream()
                .map(item -> {
                    OrderItem orderItem = new OrderItem();
                    orderItem.setOrder(order);
                    orderItem.setProduct(item.product());
                    orderItem.setQuantity(item.quantity());
                    orderItem.setPrice(item.product().getPrice());
                    return orderItem;
                })
                .toList();

        double subtotal = orderItems.stream()
                .mapToDouble(item -> item.getPrice() * item.getQuantity())
                .sum();

//        double tax = Math.round(subtotal * 0.1 * 100.0) / 100.0;

        Address address = Address.builder()
                .province(shippingAddress.province())
                .district(shippingAddress.district())
                .ward(shippingAddress.ward())
                .build();

        double shipping = ghnService.calculateFee(address);

        if (shipping <= 0) {
            throw new BusinessException(ErrorCode.VALIDATION_ERROR, null);
        }

//        double total = subtotal + shipping + tax;
        double total = subtotal + shipping;


        order.setSubtotal(subtotal);
//        order.setTax(tax);
        order.setShippingFee(shipping);
        order.setTotalAmount(total);
        order.setAddress(address.getAddress() + ", " + address.getWard() + ", " + address.getDistrict() + ", " + address.getProvince());

        order.setOrderItems(new ArrayList<>(orderItems));

        Order savedOrder = orderRepository.saveAndFlush(order);
        String txnRef = String.valueOf(System.currentTimeMillis());
        savedOrder.setVnpTxnRef(txnRef);
        savedOrder = orderRepository.saveAndFlush(savedOrder);
        System.out.println("SAVED TXN REF = " + savedOrder.getVnpTxnRef());

        if (codPayment) {
            registerCartCleanupAfterCommit(currentUser.getId(), new ArrayList<>(requestedItems.keySet()));

            String orderCode = ghnService.createOrder(name, phone, address, (int) subtotal);
            order.setOrderCode(orderCode);
            orderRepository.saveAndFlush(savedOrder);

            return new PlaceOrderResponse(
                    savedOrder.getId(),
                    savedOrder.getOrderStatus(),
                    savedOrder.getPaymentMethod(),
                    null
            );
        }

        String paymentUrl = vnpayService.createPaymentUrl(savedOrder, clientIp);

        String orderCode = ghnService.createOrder(name, phone, address, 0);
        order.setOrderCode(orderCode);
        orderRepository.saveAndFlush(savedOrder);

        return new PlaceOrderResponse(
                savedOrder.getId(),
                savedOrder.getOrderStatus(),
                savedOrder.getPaymentMethod(),
                paymentUrl
        );
    }

    @Transactional
    public Page<OrderHistoryResponse> getMyOrders(String userId, Pageable pageable) {
        return orderRepository.findByUser_IdOrderByCreatedAtDesc(userId, pageable)
                .map(this::toOrderHistoryResponse);
    }

    public OrderPreviewResponse previewOrder(PlaceOrderRequest request) {
        Map<String, Integer> requestedItems = normalizeItems(request);
        PlaceOrderRequest.ShippingAddressRequest shippingAddress = requireShippingAddress(request);

        List<OutOfStockItemResponse> failedItems = new ArrayList<>();
        List<OrderPreviewItemResponse> previewItems = new ArrayList<>();

        for (Map.Entry<String, Integer> entry : requestedItems.entrySet()) {
            String productId = entry.getKey();
            int quantity = entry.getValue();

            Product product = productRepository.findById(productId).orElse(null);
            int available = product == null ? 0 : product.getQuantity();
            if (available < quantity) {
                failedItems.add(new OutOfStockItemResponse(productId, quantity, available));
                continue;
            }

            double lineTotal = product.getPrice() * quantity;
            previewItems.add(new OrderPreviewItemResponse(
                    productId,
                    product.getName(),
                    quantity,
                    available,
                    product.getPrice(),
                    lineTotal
            ));
        }

        if (!failedItems.isEmpty()) {
            throw new BusinessException(ErrorCode.OUT_OF_STOCK, failedItems);
        }

        double subtotal = previewItems.stream().mapToDouble(OrderPreviewItemResponse::lineTotal).sum();
        double tax = Math.round(subtotal * 0.1 * 100.0) / 100.0;

        Address address = Address.builder()
                .province(shippingAddress.province())
                .district(shippingAddress.district())
                .ward(shippingAddress.ward())
                .build();
        double shipping = previewItems.isEmpty() ? 0.0 : ghnService.calculateFee(address);
        if (shipping <= 0) {
            throw new BusinessException(ErrorCode.VALIDATION_ERROR, null);
        }

        return new OrderPreviewResponse(
                previewItems,
                subtotal,
                shipping,
                tax,
                subtotal + shipping + tax
        );
    }

    public int totalOrderOfUser() {
        User user = requireCurrentUser();
        return orderRepository.countOrderByUser_Id(user.getId());
    }

    private Map<String, Integer> normalizeItems(PlaceOrderRequest request) {
        if (request == null || request.items() == null || request.items().isEmpty()) {
            throw new BusinessException(ErrorCode.VALIDATION_ERROR, null);
        }

        return request.items().stream()
                .collect(Collectors.toMap(
                        OrderItemRequest::productId,
                        OrderItemRequest::quantity,
                        Integer::sum,
                        LinkedHashMap::new
                ));
    }

    private PlaceOrderRequest.ShippingAddressRequest requireShippingAddress(PlaceOrderRequest request) {
        PlaceOrderRequest.ShippingAddressRequest shippingAddress = request.shippingAddress();
        if (shippingAddress == null || shippingAddress.province() == null || shippingAddress.province().isBlank()
                || shippingAddress.district() == null || shippingAddress.district().isBlank()
                || shippingAddress.ward() == null || shippingAddress.ward().isBlank()) {
            throw new BusinessException(ErrorCode.VALIDATION_ERROR, null);
        }
        return shippingAddress;
    }

    private String normalizePaymentMethod(String paymentMethod) {
        if (paymentMethod == null || paymentMethod.isBlank()) {
            return "VNPAY";
        }

        return paymentMethod.trim().toUpperCase();
    }

    private User requireCurrentUser() {
        String userId = JwtUtils.getCurrentUserId()
                .orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND, null));
        return userRepository.findById(userId)
                .orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND, null));
    }

    private int safeCurrentStock(String productId) {
        return productRepository.findById(productId)
                .map(Product::getQuantity)
                .orElse(0);
    }

    private void registerCartCleanupAfterCommit(String userId, List<String> orderedProductIds) {
        if (!TransactionSynchronizationManager.isSynchronizationActive()) {
            cartService.removeItemsForUser(userId, orderedProductIds);
            return;
        }

        TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
            @Override
            public void afterCommit() {
                cartService.removeItemsForUser(userId, orderedProductIds);
            }
        });
    }

    private OrderHistoryResponse toOrderHistoryResponse(Order order) {
        List<OrderHistoryItemResponse> items = order.getOrderItems().stream()
                .map(this::toOrderHistoryItemResponse)
                .toList();

        return new OrderHistoryResponse(
//                order.getId(),
                order.getOrderCode(),
                order.getOrderStatus(),
                order.getPaymentMethod(),
                order.getPaymentStatus(),
                order.getSubtotal() == null ? 0.0 : order.getSubtotal(),
                order.getShippingFee() == null ? 0.0 : order.getShippingFee(),
                order.getTax() == null ? 0.0 : order.getTax(),
                order.getTotalAmount() == null ? 0.0 : order.getTotalAmount(),
                order.getCreatedAt() == null ? null : order.getCreatedAt().toString(),
                order.getUpdatedAt() == null ? null : order.getUpdatedAt().toString(),
                items
        );
    }

    private OrderHistoryItemResponse toOrderHistoryItemResponse(OrderItem item) {
        Product product = item.getProduct();
        String image = product.getImages() == null || product.getImages().isEmpty()
                ? null
                : product.getImages().get(0).getUrl();

        return new OrderHistoryItemResponse(
                item.getId(),
                product.getId(),
                product.getName(),
                item.getQuantity(),
                item.getPrice(),
                image
        );
    }

    private record ReservedItem(Product product, int quantity) {
    }

    // 15s
    @Scheduled(fixedRate = 15000)
    @Transactional
    public void syncGHNOrderStatusEvery15Seconds() {
        List<Order> orders = orderRepository.findAll();

        for (Order order : orders) {
            try {
                String ghnStatus = ghnService.getOrderStatus(order.getOrderCode());

                if ("delivering".equals(ghnStatus)) {
                    order.setOrderStatus(OrderStatus.DELIVERING);
                } else if ("delivered".equals(ghnStatus)) {
                    order.setOrderStatus(OrderStatus.DELIVERED);
                } else if ("cancel".equals(ghnStatus)) {
                    order.setOrderStatus(OrderStatus.CANCELED);
                }

            } catch (Exception e) {
                log.error("Không thể đồng bộ trạng thái GHN cho orderCode={}", order.getOrderCode(), e);
            }
        }
    }
}
