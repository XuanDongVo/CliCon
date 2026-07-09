package com.server.controller;

import com.server.dto.response.ApiResponse;
import com.server.entity.District;
import com.server.entity.Province;
import com.server.entity.Ward;
import com.server.service.GHNService;
import lombok.AccessLevel;
import lombok.experimental.FieldDefaults;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/v1/locations")
@FieldDefaults(level = AccessLevel.PRIVATE)
public class LocationController {

    @Autowired
    GHNService ghnService;

    // 1. Lấy tất cả tỉnh thành trực tiếp từ GHN
    @GetMapping("/provinces")
    public ResponseEntity<ApiResponse<List<Province>>> getAllProvinces() {
        List<Province> provinces = ghnService.getProvinces();

        return ResponseEntity.ok(
                ApiResponse.<List<Province>>builder()
                        .code(String.valueOf(HttpStatus.OK.value()))
                        .success(true)
                        .message("Fetched all provinces from GHN successfully")
                        .data(provinces)
                        .build());
    }

    // 2. Lấy quận huyện dựa trên provinceId
    @GetMapping("/districts")
    public ResponseEntity<ApiResponse<List<District>>> getDistricts(
            @RequestParam("provinceId") int provinceId
    ) {
        List<District> districts = ghnService.getDistricts(provinceId);

        return ResponseEntity.ok(
                ApiResponse.<List<District>>builder()
                        .code(String.valueOf(HttpStatus.OK.value()))
                        .success(true)
                        .message("Fetched all districts from province " + provinceId + " successfully")
                        .data(districts)
                        .build());
    }

    // 3. Lấy phường xã dựa trên districtId
    @GetMapping("/wards")
    public ResponseEntity<ApiResponse<List<Ward>>> getWards(
            @RequestParam("districtId") int districtId
    ) {
        List<Ward> wards = ghnService.getWards(districtId);

        return ResponseEntity.ok(
                ApiResponse.<List<Ward>>builder()
                        .code(String.valueOf(HttpStatus.OK.value()))
                        .success(true)
                        .message("Fetched all wards from district " + districtId + " successfully")
                        .data(wards)
                        .build());
    }
}