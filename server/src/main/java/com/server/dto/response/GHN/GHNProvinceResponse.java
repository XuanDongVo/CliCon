package com.server.dto.response.GHN;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

import java.util.List;

@Data
public class GHNProvinceResponse {
    private int code;
    private String message;
    private List<ProvinceData> data;

    @Data
    public static class ProvinceData {
        @JsonProperty("ProvinceID")
        private int provinceId;
        @JsonProperty("ProvinceName")
        private String provinceName;
        @JsonProperty("NameExtension")
        private List<String> nameExtension;
    }
}
