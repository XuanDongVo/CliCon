package com.server.dto.response.GHN;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

import java.util.List;

@Data
public class GHNWardResponse {
    private int code;
    private String message;
    private List<WardData> data;

    @Data
    public static class WardData {
        @JsonProperty("WardCode")
        private String wardCode;
        @JsonProperty("WardName")
        private String wardName;
        @JsonProperty("NameExtension")
        private List<String> nameExtension;
    }
}
