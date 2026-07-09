package com.server.dto.request.GHN;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class GHNCreateOrderRequest {
    @JsonProperty("to_name")
    String toName;

    @JsonProperty("to_phone")
    String toPhone;

    @JsonProperty("to_address")
    String toAddress;

    @JsonProperty("to_ward_name")
    String toWardName;

    @JsonProperty("to_district_name")
    String toDistrictName;

    @JsonProperty("to_province_name")
    String toProvinceName;

    @JsonProperty("service_type_id")
    int serviceTypeId;

    @JsonProperty("payment_type_id")
    int paymentTypeId;

    @JsonProperty("required_note")
    String requiredNote;

    @JsonProperty("cod_amount")
    int codAmount;

    @Builder.Default
    int weight = 100;

    @Builder.Default
    int length = 20;

    @Builder.Default
    int width = 20;

    @Builder.Default
    int height = 20;

    @Builder.Default
    String content= "Mô hình xe";
}
