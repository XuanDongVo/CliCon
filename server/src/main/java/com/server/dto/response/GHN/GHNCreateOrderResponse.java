package com.server.dto.response.GHN;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@JsonIgnoreProperties(ignoreUnknown = true)
public class GHNCreateOrderResponse {
    private int code;
    private String message;

    private GHNCreateOrderData data;

    @JsonProperty("message_display")
    private String messageDisplay;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @JsonIgnoreProperties(ignoreUnknown = true)
    public static class GHNCreateOrderData {
        @JsonProperty("order_code")
        private String orderCode;

        @JsonProperty("sort_code")
        private String sortCode;

        @JsonProperty("trans_type")
        private String transType;

        @JsonProperty("total_fee")
        private Double totalFee;

        @JsonProperty("expected_delivery_time")
        private String expectedDeliveryTime;
    }
}