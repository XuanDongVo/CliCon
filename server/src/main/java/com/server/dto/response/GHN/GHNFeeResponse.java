package com.server.dto.response.GHN;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.experimental.FieldDefaults;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
public class GHNFeeResponse {
    int code;
    String message;
    FeeData data;

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @FieldDefaults(level = AccessLevel.PRIVATE)
    public static class FeeData {
        double total;

        @JsonProperty("service_fee")
        double serviceFee;

        @JsonProperty("insurance_fee")
        double insuranceFee;

        @JsonProperty("pick_station_fee")
        double pickStationFee;

        @JsonProperty("coupon_value")
        double couponValue;

        @JsonProperty("r2s_fee")
        double r2sFee;

        @JsonProperty("document_return")
        double documentReturn;

        @JsonProperty("double_check")
        double doubleCheck;

        @JsonProperty("cod_fee")
        double codFee;

        @JsonProperty("pick_remote_areas_fee")
        double pickRemoteAreasFee;

        @JsonProperty("deliver_remote_areas_fee")
        double deliverRemoteAreasFee;

        @JsonProperty("cod_failed_fee")
        double codFailedFee;
    }
}