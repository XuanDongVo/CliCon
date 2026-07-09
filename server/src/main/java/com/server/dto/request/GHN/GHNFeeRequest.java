package com.server.dto.request.GHN;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.experimental.FieldDefaults;

import java.util.ArrayList;
import java.util.List;

@Builder
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
@JsonInclude(JsonInclude.Include.NON_NULL)
public class GHNFeeRequest {

    @JsonProperty("service_type_id")
    @Builder.Default
    int serviceTypeId = 2;

    @JsonProperty("insurance_value")
    int insuranceValue;

    String coupon;

    @JsonProperty("cod_failed_amount")
    int codFailedAmount;

    @JsonProperty("from_district_id")
    Integer fromDistrictId;

    @JsonProperty("from_ward_code")
    String fromWardCode;

    @JsonProperty("to_ward_code")
    String toWardCode; // required

    @JsonProperty("to_district_id")
    int toDistrictId;  // required

    int weight;  // required
    int length;
    int width;
    int height;

    @JsonProperty("cod_value")
    int codValue;

    // service_type_id = 5 thì dùng (nó là hàng nặng)
    @JsonProperty("items")
    @Builder.Default
    List<Item> items = new ArrayList<>();

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Item {
        String name;
        String code;
        int quantity;
        int height;
        int weight;
        int width;
        int length;
    }
}


