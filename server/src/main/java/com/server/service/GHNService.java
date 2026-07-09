package com.server.service;

import com.server.dto.request.GHN.GHNCreateOrderRequest;
import com.server.dto.request.GHN.GHNFeeRequest;
import com.server.dto.response.GHN.GHNCreateOrderResponse;
import com.server.dto.response.GHN.GHNDistrictResponse;
import com.server.dto.response.GHN.GHNFeeResponse;
import com.server.dto.response.GHN.GHNOrderDetailResponse;
import com.server.dto.response.GHN.GHNProvinceResponse;
import com.server.dto.response.GHN.GHNWardResponse;
import com.server.entity.Address;
import com.server.entity.District;
import com.server.entity.Province;
import com.server.entity.Ward;
import com.server.exception.BusinessException;
import com.server.exception.ErrorCode;
import com.server.repository.DistrictRepository;
import com.server.repository.ProvinceRepository;
import com.server.repository.WardRepository;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
@Slf4j
public class GHNService {
    final RestClient restClient = RestClient.create();

    @Value("${GHN_API_TOKEN}")
    String API_TOKEN;

    @Value("${GHN_SHOP_ID}")
    String SHOP_ID;

    @Value("${GHN_GET_PROVINCE}")
    String GET_PROVINCE_API;

    @Value("${GHN_GET_DISTRICT}")
    String GET_DISTRICT_API;

    @Value("${GHN_GET_WARD}")
    String GET_WARD_ENDPOINT;

    @Value("${GHN_FEE_SERVICE_API}")
    String FEE_SERVICE_API;

    @Autowired
    ProvinceRepository provinceRepository;
    @Autowired
    DistrictRepository districtRepository;
    @Autowired
    WardRepository wardRepository;

    public int getProvinceId(String provinceName) {
        try {
            GHNProvinceResponse response = restClient.get()
                    .uri(GET_PROVINCE_API)
                    .header("Token", API_TOKEN)
                    .retrieve()
                    .body(GHNProvinceResponse.class);

            if (response != null && response.getData() != null) {
                return response.getData().stream()
                        .filter(p -> p.getProvinceName().equalsIgnoreCase(provinceName) ||
                                (p.getNameExtension() != null && p.getNameExtension().contains(provinceName)))
                        .map(GHNProvinceResponse.ProvinceData::getProvinceId)
                        .findFirst()
                        .orElse(-1);
            }
        } catch (Exception e) {
            // Log lỗi
            e.printStackTrace();
        }
        return -1;
    }

    public int getDistrictId(String districtName, int provinceId) {
        Map<String, Object> body = Map.of("province_id", provinceId);

        try {
            GHNDistrictResponse response = restClient.post()
                    .uri(GET_DISTRICT_API)
                    .header("Token", API_TOKEN)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(body) // Gửi {"province_id": xxx}
                    .retrieve()
                    .body(GHNDistrictResponse.class);

            if (response != null && response.getData() != null) {
                return response.getData().stream()
                        .filter(p -> p.getDistrictName().equalsIgnoreCase(districtName) ||
                                (p.getNameExtension() != null && p.getNameExtension().contains(districtName)))
                        .map(GHNDistrictResponse.DistrictData::getDistrictID)
                        .findFirst()
                        .orElse(-1);
            }
        } catch (Exception e) {
            // Log lỗi
            e.printStackTrace();

        }
        return -1;
    }

    public String getWardCode(String wardName, int districtId) {
        Map<String, Object> body = Map.of("district_id", districtId);

        try {
            GHNWardResponse response = restClient.post()
                    .uri(GET_WARD_ENDPOINT)
                    .header("Token", API_TOKEN)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(body) // Gửi {"province_id": xxx}
                    .retrieve()
                    .body(GHNWardResponse.class);

            if (response != null && response.getData() != null) {
                return response.getData().stream()
                        .filter(d -> d.getWardName().equalsIgnoreCase(wardName))
                        .filter(p -> p.getWardName().equalsIgnoreCase(wardName) ||
                                (p.getNameExtension() != null && p.getNameExtension().contains(wardName)))
                        .map(GHNWardResponse.WardData::getWardCode)
                        .findFirst()
                        .orElse(null);
            }
        } catch (Exception e) {
            // Log lỗi
            e.printStackTrace();
        }
        return null;
    }

    public double calculateFee(Address address) {
        int provinceId = getProvinceId(address.getProvince());
        int districtId = getDistrictId(address.getDistrict(), provinceId);
        String wardCode = getWardCode(address.getWard(), districtId);

        if (districtId == -1 || wardCode == null) {
            log.error("Không tìm thấy địa chỉ hợp lệ trên hệ thống GHN để tính phí");
            return -1;
        }
        GHNFeeRequest request = GHNFeeRequest.builder()
                .serviceTypeId(2)
                .insuranceValue(0)
                .toDistrictId(districtId)
                .toWardCode(wardCode)
                .weight(100)
                .length(15)
                .width(15)
                .height(15)
                .items(new ArrayList<>())
                .build();

        try {
            GHNFeeResponse response = restClient.post()
                    .uri(FEE_SERVICE_API)
                    .header("Token", API_TOKEN)
                    .header("ShopId", SHOP_ID)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(request)
                    .retrieve()
                    .body(GHNFeeResponse.class);

            if (response != null && response.getCode() == 200) {
                log.info("Phí vận chuyển tính được: {}", response.getData().getTotal());
                return response.getData().getTotal();
            } else {
                log.warn("API GHN trả về lỗi: {}", response != null ? response.getMessage() : "Unknown");
            }
        } catch (Exception e) {
            log.error("Lỗi khi kết nối API GHN: {}", e.getMessage());
        }

        return -999;
    }

    public String createOrder(String name, String phone, Address address, int codAmount) {
        GHNCreateOrderRequest request = GHNCreateOrderRequest.builder()
                .toName(name)
                .toPhone(phone)
                .toAddress(address.getWard() + ", " + address.getDistrict() + ", " + address.getProvince())
                .toWardName(address.getWard())
                .toDistrictName(address.getDistrict())
                .toProvinceName(address.getProvince())
                .serviceTypeId(2)
                .paymentTypeId(2)
                .requiredNote("KHONGCHOXEMHANG")
                .codAmount(codAmount)
                .build();

        try {
            GHNCreateOrderResponse response = restClient.post()
                    .uri("https://dev-online-gateway.ghn.vn/shiip/public-api/v2/shipping-order/create")
                    .header("Token", API_TOKEN)
                    .body(request)
                    .retrieve()
                    .body(GHNCreateOrderResponse.class);

            if (response == null) {
                throw new BusinessException(ErrorCode.VALIDATION_ERROR, "GHN response is null");
            }

            if (response.getCode() != 200 || response.getData() == null) {
                log.warn("API GHN tạo đơn trả về lỗi: {}", response.getMessage());
                throw new BusinessException(ErrorCode.VALIDATION_ERROR, response.getMessage());
            }

            String orderCode = response.getData().getOrderCode();

            if (orderCode == null || orderCode.isBlank()) {
                throw new BusinessException(ErrorCode.VALIDATION_ERROR, "GHN order_code is empty");
            }

            log.info("Tạo đơn GHN thành công, order_code: {}", orderCode);
            return orderCode;

        } catch (BusinessException e) {
            throw e;
        } catch (Exception e) {
            log.error("Lỗi khi tạo đơn GHN: {}", e.getMessage());
            throw new BusinessException(ErrorCode.VALIDATION_ERROR, "Không thể tạo đơn hàng GHN");
        }
    }

    public String getOrderStatus(String orderCode) {
        try {
            Map<String, String> request = Map.of("order_code", orderCode);

            GHNOrderDetailResponse response = restClient.post()
                    .uri("https://dev-online-gateway.ghn.vn/shiip/public-api/v2/shipping-order/detail")
                    .header("Token", API_TOKEN)
                    .header("ShopId", SHOP_ID)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(request)
                    .retrieve()
                    .body(GHNOrderDetailResponse.class);

            if (response == null) {
                throw new BusinessException(ErrorCode.VALIDATION_ERROR, "GHN response is null");
            }

            if (response.getCode() != 200 || response.getData() == null) {
                log.warn("API GHN lấy trạng thái đơn trả về lỗi: {}", response.getMessage());
                throw new BusinessException(ErrorCode.VALIDATION_ERROR, response.getMessage());
            }

            String status = response.getData().getStatus();

            if (status == null || status.isBlank()) {
                throw new BusinessException(ErrorCode.VALIDATION_ERROR, "GHN status is empty");
            }

            log.info("Trạng thái GHN mới nhất của order_code {} là {}", orderCode, status);

            return status;

        } catch (BusinessException e) {
            throw e;
        } catch (Exception e) {
            log.error("Lỗi khi lấy trạng thái đơn GHN", e);
            throw new BusinessException(ErrorCode.VALIDATION_ERROR, "Không thể lấy trạng thái đơn hàng GHN");
        }
    }

    public List<GHNProvinceResponse.ProvinceData> fetchAllProvinces() {
        try {
            GHNProvinceResponse response = restClient.get()
                    .uri(GET_PROVINCE_API)
                    .header("Token", API_TOKEN)
                    .retrieve()
                    .body(GHNProvinceResponse.class);
            return (response != null && response.getData() != null) ? response.getData() : new ArrayList<>();
        } catch (Exception e) {
            return new ArrayList<>();
        }
    }

    public List<GHNDistrictResponse.DistrictData> fetchDistricts(int provinceId) {
        try {
            return restClient.post()
                    .uri(GET_DISTRICT_API)
                    .header("Token", API_TOKEN)
                    .body(Map.of("province_id", provinceId))
                    .retrieve()
                    .body(GHNDistrictResponse.class).getData();
        } catch (Exception e) {
            return new ArrayList<>();
        }
    }

    public List<GHNWardResponse.WardData> fetchWards(int districtId) {
        try {
            return restClient.post()
                    .uri(GET_WARD_ENDPOINT)
                    .header("Token", API_TOKEN)
                    .body(Map.of("district_id", districtId))
                    .retrieve()
                    .body(GHNWardResponse.class).getData();
        } catch (Exception e) {
            return new ArrayList<>();
        }
    }

    public List<Province> getProvinces() {
        return provinceRepository.findAll();
    }

    public List<District> getDistricts(int provinceId) {
        return districtRepository.findByProvinceId(provinceId);
    }

    public List<Ward> getWards(int districtId) {
        return wardRepository.findByDistrictId(districtId);
    }
}