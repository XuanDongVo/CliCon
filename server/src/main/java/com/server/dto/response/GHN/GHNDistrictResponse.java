package com.server.dto.response.GHN;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

import java.util.List;

@Data
public class GHNDistrictResponse {
    private int code;
    private String message;
    private List<DistrictData> data;

    @Data
    public static class DistrictData {
        @JsonProperty("DistrictID")
        private int districtID;
        @JsonProperty("DistrictName")
        private String districtName;
        @JsonProperty("NameExtension")
        private List<String> nameExtension;
    }
}
