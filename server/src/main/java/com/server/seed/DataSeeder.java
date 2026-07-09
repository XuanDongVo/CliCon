package com.server.seed;

import com.server.entity.Category;
import com.server.entity.District;
import com.server.entity.Image;
import com.server.entity.Product;
import com.server.entity.Province;
import com.server.entity.Role;
import com.server.entity.User;
import com.server.entity.UserRole;
import com.server.entity.Ward;
import com.server.repository.CategoryRepository;
import com.server.repository.DistrictRepository;
import com.server.repository.ProductRepository;
import com.server.repository.ProvinceRepository;
import com.server.repository.RoleRepository;
import com.server.repository.UserRepository;
import com.server.repository.UserRoleRepository;
import com.server.repository.WardRepository;
import com.server.service.GHNService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.io.Resource;
import org.springframework.core.io.support.PathMatchingResourcePatternResolver;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;
import com.server.entity.Auction;
import com.server.entity.AuctionOrder;
import com.server.entity.BidProduct;
import com.server.enums.AuctionStatus;
import com.server.enums.AuctionOrderStatus;
import com.server.enums.AuctionPaymentStatus;
import com.server.repository.AuctionRepository;
import com.server.repository.BidProductRepository;
import com.server.repository.AuctionOrderRepository;

import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

import java.io.InputStream;
import java.util.ArrayList;
import java.util.List;

@Configuration
@RequiredArgsConstructor
@Slf4j
public class DataSeeder {

    private final RoleRepository roleRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final UserRoleRepository userRoleRepository;
    private final ProductRepository productRepository;
    private final AuctionRepository auctionRepository;
    private final BidProductRepository bidProductRepository;
    private final AuctionOrderRepository auctionOrderRepository;
    private final ObjectMapper objectMapper;

    private final GHNService ghnService;
    private final ProvinceRepository provinceRepository;
    private final DistrictRepository districtRepository;
    private final WardRepository wardRepository;
    private final CategoryRepository categoryRepository;

    @Bean
    CommandLineRunner seedData() {
        return args -> {

            // Seed ADMIN role
            if (!roleRepository.existsByRoleName("ADMIN")) {
                Role adminRole = new Role();
                adminRole.setRoleName("ADMIN");
                roleRepository.save(adminRole);
                System.out.println("Created ADMIN role");
            }

            // Seed USER role
            if (!roleRepository.existsByRoleName("USER")) {
                Role userRole = new Role();
                userRole.setRoleName("USER");
                roleRepository.save(userRole);
                System.out.println("Created USER role");
            }

            // Seed SELLER role
            if (!roleRepository.existsByRoleName("SELLER")) {
                Role sellerRole = new Role();
                sellerRole.setRoleName("SELLER");
                roleRepository.save(sellerRole);
                System.out.println("Created SELLER role");
            }

            // Seed admin account
            if (!userRepository.existsByUsername("admin")) {

                Role adminRole = roleRepository.findByRoleName("ADMIN")
                        .orElseThrow();

                User admin = new User();
                admin.setUsername("admin");
                admin.setEmail("admin@gmail.com");
                admin.setPassword(passwordEncoder.encode("123456"));

                userRepository.save(admin);

                UserRole userRole = new UserRole();
                userRole.setUser(admin);
                userRole.setRole(adminRole);

                userRoleRepository.save(userRole);

                System.out.println("Created default admin account");

            }

            // ===== USER ROLE =====
            Role userRole = roleRepository.findByRoleName("USER")
                    .orElseThrow();

            // ===== USER 1 =====
            if (!userRepository.existsByEmail("22130043@st.hcmuaf.edu.vn")) {

                User user1 = new User();
                user1.setUsername("user1");
                user1.setEmail("22130043@st.hcmuaf.edu.vn");
                user1.setPassword(passwordEncoder.encode("123456"));

                userRepository.save(user1);

                UserRole ur1 = new UserRole();
                ur1.setUser(user1);
                ur1.setRole(userRole);

                userRoleRepository.save(ur1);

                System.out.println("Created user 22130043");
            }

            // ===== USER 2 =====
            if (!userRepository.existsByEmail("dong@gmail.com")) {

                User user2 = new User();
                user2.setUsername("dong");
                user2.setEmail("dong@gmail.com");
                user2.setPassword(passwordEncoder.encode("123456"));

                userRepository.save(user2);

                UserRole ur2 = new UserRole();
                ur2.setUser(user2);
                ur2.setRole(userRole);

                userRoleRepository.save(ur2);

                System.out.println("Created user voxuandong");
            }

            // category data
            seedCategory();
            // product data
            seedProducts();
            // auction data (seed only if none exist)
            seedAuctions();
            // auction payment data (seed only if none exist)
//            seedAuctionOrders();
            // ghn address (province, district, ward)
            seedGHNAddresses();
        };
    }

    private void seedCategory() throws Exception {
        if (categoryRepository.count() > 0) {
            System.out.println("Category đã tồn tại, bỏ qua seed data.");
            return;
        }
        InputStream inputStream = getClass().getResourceAsStream("/data/brand/Brands.json");
        if (inputStream == null) {
            System.out.println("Không tìm thấy file brands.json!");
            return;
        }

        JsonNode rootNode = objectMapper.readTree(inputStream);
        List<Category> categoriesToSave = new ArrayList<>();

        for (JsonNode node : rootNode) {
            Category categories = new Category();
            categories.setName(node.get("name").asText().trim());

            // Xử lý cover_img
            if (node.has("img")) {
                Image coverImg = new Image();
                coverImg.setUrl(node.get("img").asText());
                coverImg.setDescription("Cover for brand " + categories.getName());
            }
            categoriesToSave.add(categories);
        }

        categoryRepository.saveAll(categoriesToSave);
        categoryRepository.flush(); // ÉP BUỘC ĐẨY XUỐNG DB NGAY LẬP TỨC
        log.info("Đã seed thành công {} categories.", categoriesToSave.size());
    }

    private void seedProducts() {
        if (productRepository.count() > 0) {
            log.info("Sản phẩm đã tồn tại, bỏ qua seed data.");
            return;
        }

        // 1. Load Map Category để tra cứu (Key là tên Category viết thường)
        Map<String, Category> categoryMap = categoryRepository.findAll().stream()
                .collect(Collectors.toMap(
                        c -> c.getName().toLowerCase().trim(),
                        c -> c,
                        (existing, replacement) -> existing)
                );

        try {
            PathMatchingResourcePatternResolver resolver = new PathMatchingResourcePatternResolver();
            // Tìm tất cả file .json trong resources/data/product/
            Resource[] resources = resolver.getResources("classpath:data/product/*.json");

            for (Resource resource : resources) {
                String fileName = resource.getFilename();
                if (fileName == null) continue;

                // 2. XỬ LÝ TÊN FILE THÀNH TÊN CATEGORY
                // Ví dụ: "007 Movie Car data.json" -> "007 Movie Car"
                String categoryNameFromFile = fileName
                        .replaceFirst("(?i)\\s*data\\.json$", "") // Xóa " data.json"
                        .replaceFirst("(?i)\\.json$", "")          // Xóa ".json" nếu không có chữ data
                        .toLowerCase()
                        .trim();

                Category category = categoryMap.get(categoryNameFromFile);

                if (category == null) {
                    log.warn("CẢNH BÁO: Không tìm thấy Category '{}' trong DB ứng với file '{}'", categoryNameFromFile, fileName);
                    continue; // Bỏ qua file này nếu không có category tương ứng
                }

                log.info("Đang import dữ liệu từ file: {} (Category: {})", fileName, category.getName());

                try (InputStream inputStream = resource.getInputStream()) {
                    JsonNode rootNode = objectMapper.readTree(inputStream);
                    if (rootNode == null) continue;

                    List<Product> batchProducts = new ArrayList<>();
                    // Dùng Set để tránh trùng tên sản phẩm ngay trong nội bộ 1 file
                    Set<String> seenInFile = new HashSet<>();

                    for (JsonNode node : rootNode) {
                        String productName = node.get("name").asText();

                        // Kiểm tra trùng lặp để tránh lỗi Duplicate Entry
//                    if (seenInFile.contains(productName) || productRepository.existsByName(productName)) {
//                        continue;
//                    }

                        Product product = new Product();
                        product.setName(productName);
                        product.setPrice(Math.round(Math.random() * 10000) * 100);
                        product.setQuantity((int) (Math.random() * 100));
                        product.setMaterial("Die-cast");
                        product.setTotalSold((int) Math.floor(Math.random() * 5001));
                        product.setViewCount((int) Math.floor(Math.random() * 90001));

                        // Gán Category lấy từ tên file
                        product.setCategory(category);

                        JsonNode info = node.get("item_info");
                        product.setSize(info.has("Scale") ? info.get("Scale").asText() : "1:64");

                        // Xử lý ảnh
                        List<Image> images = new ArrayList<>();
                        if (node.has("img")) {
                            for (JsonNode imgUrl : node.get("img")) {
                                Image image = new Image();
                                image.setUrl(imgUrl.asText());
                                image.setDescription(productName);
                                images.add(image);
                            }
                        }
                        product.setImages(images);

                        batchProducts.add(product);
                        seenInFile.add(productName);
                    }

                    if (!batchProducts.isEmpty()) {
                        productRepository.saveAll(batchProducts);
                        log.info("Lưu thành công {} sản phẩm của Brand: {}", batchProducts.size(), category.getName());
                    }
                }
            }
        } catch (Exception e) {
            log.error("Lỗi khi thực hiện seed product: ", e);
        }
    }

    private void seedAuctions() {
        if (auctionRepository.count() > 0) {
            System.out.println("Auctions already exist, skip seeding.");
            return;
        }

        try {
            User admin = userRepository.findByUsername("admin")
                    .orElseThrow(() -> new IllegalStateException("Admin user not found"));

            List<Product> products = productRepository.findAll()
                    .stream()
                    .limit(12)
                    .collect(Collectors.toList());

            if (products.isEmpty()) {
                System.out.println("No products available to create auctions.");
                return;
            }

            LocalDateTime now = LocalDateTime.now();

            // Mốc thời gian
            LocalDateTime endOfMay = LocalDateTime.of(2026, 5, 31, 23, 59, 59);
            LocalDateTime startOfJune = LocalDateTime.of(2026, 6, 1, 0, 0);

            for (int i = 0; i < products.size(); i++) {
                Product p = products.get(i);

                BidProduct bidProduct = new BidProduct();
                bidProduct.setName(p.getName());
                bidProduct.setImages(p.getImages());
                bidProduct.setStatus("ACTIVE");
                bidProduct.setUserId(admin);

                BidProduct savedBidProduct = bidProductRepository.save(bidProduct);

                Auction a = new Auction();
                a.setProduct(savedBidProduct);
                a.setSeller(admin);

                double startPrice = p.getPrice() != 0
                        ? p.getPrice()
                        : Math.round(Math.random() * 100000);

                a.setStartPrice(startPrice);
                a.setCurrentPrice(startPrice);
                a.setMaxPrice(startPrice * 3);
                a.setInactivityLimitSeconds(120);

                if (i < products.size() / 2) {
                    // ===== OPEN AUCTIONS =====
                    LocalDateTime start = now.minusMinutes(5);

                    a.setStartTime(start);
                    a.setEndTime(endOfMay.minusDays(i)); // trải đều đến cuối tháng 5
                    a.setLastBidTime(start);
                    a.setStatus(AuctionStatus.OPEN);

                } else {
                    // ===== SCHEDULED AUCTIONS =====
                    LocalDateTime start = startOfJune.plusDays(i); // trải đều tháng 6
                    LocalDateTime end = start.plusHours(2);

                    a.setStartTime(start);
                    a.setEndTime(end);
                    a.setLastBidTime(start);
                    a.setStatus(AuctionStatus.SCHEDULED);
                }

                auctionRepository.save(a);
            }

            System.out.println("Seeded auctions with OPEN + SCHEDULED.");
        } catch (Exception e) {
            e.printStackTrace();
        }
    }

    private void seedAuctionOrders() {
        if (auctionOrderRepository.count() > 0) {
            System.out.println("Auction orders already exist, skip seeding.");
            return;
        }

        try {
            List<Auction> auctions = auctionRepository.findAll().stream().limit(3).collect(Collectors.toList());
            if (auctions.isEmpty()) {
                System.out.println("No auctions found for auction order seed.");
                return;
            }

            User winner1 = userRepository.findByUsername("user1").orElseThrow();
            User winner2 = userRepository.findByUsername("dong").orElseThrow();
            User seller = userRepository.findByUsername("admin").orElseThrow();

            if (auctions.size() > 0) {
                Auction auction = auctions.get(0);
                auction.setStatus(AuctionStatus.ENDED);
                auction.setWinner(winner1);
                auctionRepository.save(auction);

                AuctionOrder pendingOrder = new AuctionOrder();
                pendingOrder.setAuction(auction);
                pendingOrder.setWinner(winner1);
                pendingOrder.setSeller(seller);
                pendingOrder.setWinningAmount(auction.getCurrentPrice());
                pendingOrder.setSubtotal(auction.getCurrentPrice());
                pendingOrder.setShippingFee(0.0);
                pendingOrder.setTax(0.0);
                pendingOrder.setTotalAmount(auction.getCurrentPrice());
                pendingOrder.setPaymentMethod("VNPAY");
                pendingOrder.setPaymentStatus(AuctionPaymentStatus.UNPAID);
                pendingOrder.setOrderStatus(AuctionOrderStatus.PENDING_PAYMENT);
                pendingOrder.setPaymentDeadlineAt(LocalDateTime.now().plusMinutes(45));
                auctionOrderRepository.save(pendingOrder);
            }

            if (auctions.size() > 1) {
                Auction auction = auctions.get(1);
                auction.setStatus(AuctionStatus.ENDED);
                auction.setWinner(winner2);
                auctionRepository.save(auction);

                AuctionOrder paidOrder = new AuctionOrder();
                paidOrder.setAuction(auction);
                paidOrder.setWinner(winner2);
                paidOrder.setSeller(seller);
                paidOrder.setWinningAmount(auction.getCurrentPrice());
                paidOrder.setSubtotal(auction.getCurrentPrice());
                paidOrder.setShippingFee(0.0);
                paidOrder.setTax(0.0);
                paidOrder.setTotalAmount(auction.getCurrentPrice());
                paidOrder.setPaymentMethod("VNPAY");
                paidOrder.setPaymentStatus(AuctionPaymentStatus.PAID);
                paidOrder.setOrderStatus(AuctionOrderStatus.PLACED);
                paidOrder.setPaymentDeadlineAt(LocalDateTime.now().minusMinutes(15));
                paidOrder.setPaidAt(LocalDateTime.now().minusMinutes(10));
                paidOrder.setVnpTxnRef("AUCSEEDPAID01");
                paidOrder.setVnpTransactionNo("SEED123456");
                paidOrder.setVnpResponseCode("00");
                paidOrder.setVnpTransactionStatus("00");
                paidOrder.setVnpPayDate(LocalDateTime.now().minusMinutes(10).format(java.time.format.DateTimeFormatter.ofPattern("yyyyMMddHHmmss")));
                auctionOrderRepository.save(paidOrder);
            }

            if (auctions.size() > 2) {
                Auction auction = auctions.get(2);
                auction.setStatus(AuctionStatus.ENDED);
                auction.setWinner(winner1);
                auctionRepository.save(auction);

                AuctionOrder expiredOrder = new AuctionOrder();
                expiredOrder.setAuction(auction);
                expiredOrder.setWinner(winner1);
                expiredOrder.setSeller(seller);
                expiredOrder.setWinningAmount(auction.getCurrentPrice());
                expiredOrder.setSubtotal(auction.getCurrentPrice());
                expiredOrder.setShippingFee(0.0);
                expiredOrder.setTax(0.0);
                expiredOrder.setTotalAmount(auction.getCurrentPrice());
                expiredOrder.setPaymentMethod("VNPAY");
                expiredOrder.setPaymentStatus(AuctionPaymentStatus.EXPIRED);
                expiredOrder.setOrderStatus(AuctionOrderStatus.EXPIRED);
                expiredOrder.setPaymentDeadlineAt(LocalDateTime.now().minusMinutes(5));
                expiredOrder.setExpiredAt(LocalDateTime.now().minusMinutes(5));
                expiredOrder.setCancelReason("Payment not completed within 1 hour");
                auctionOrderRepository.save(expiredOrder);
            }

            System.out.println("Seeded auction orders for pending/paid/expired states.");
        } catch (Exception e) {
            log.error("Failed to seed auction orders", e);
        }
    }

    public void seedGHNAddresses() {
        // Kiểm tra nếu đã có dữ liệu thì không chạy nữa để đỡ tốn thời gian/API
        if (provinceRepository.count() > 0) {
            log.info("Dữ liệu địa chỉ GHN đã tồn tại, bỏ qua seed.");
            return;
        }

        log.info("Bắt đầu đồng bộ dữ liệu hành chính từ GHN (Quá trình này có thể mất vài phút)...");

        try {
            // 1. Đồng bộ Tỉnh
            var ghnProvinces = ghnService.fetchAllProvinces();
            if (ghnProvinces == null || ghnProvinces.isEmpty()) {
                log.warn("Không lấy được dữ liệu tỉnh từ GHN API");
                return;
            }

            List<Province> provinces = ghnProvinces.stream().map(p ->
                    new Province(p.getProvinceId(), p.getProvinceName())
            ).collect(Collectors.toList());

            provinceRepository.saveAll(provinces);
            log.info("Đã lưu {} tỉnh thành.", provinces.size());

            // 2. Đồng bộ Huyện và Xã
            for (Province province : provinces) {
                var ghnDistricts = ghnService.fetchDistricts(province.getProvinceId());
                if (ghnDistricts == null) continue;

                List<District> districts = ghnDistricts.stream().map(d ->
                        new District(d.getDistrictID(), d.getDistrictName(), province)
                ).collect(Collectors.toList());

                districtRepository.saveAll(districts);

                for (District district : districts) {
                    var ghnWards = ghnService.fetchWards(district.getDistrictId());
                    if (ghnWards == null) continue;

                    List<Ward> wards = ghnWards.stream().map(w ->
                            new Ward(w.getWardCode(), w.getWardName(), district)
                    ).collect(Collectors.toList());

                    wardRepository.saveAll(wards);
                }
                log.info("Đã đồng bộ xong các quận/huyện của: {}", province.getProvinceName());
            }
            log.info("Đồng bộ toàn bộ địa chỉ hoàn tất!");
        } catch (Exception e) {
            log.error("Lỗi khi đồng bộ địa chỉ: {}", e.getMessage());
        }
    }
}