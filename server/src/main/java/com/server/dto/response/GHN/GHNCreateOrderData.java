package com.server.dto.response.GHN;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class GHNCreateOrderData {
    @JsonProperty("order_code")
    private String orderCode;

    @JsonProperty("total_fee")
    private String totalFee;

    @JsonProperty("expected_delivery_time")
    private String expectedDeliveryTime;
}
