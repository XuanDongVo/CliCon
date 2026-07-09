package com.server.dto.rabbitMQ;

import com.server.enums.EmailType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.io.Serializable;
import java.util.List;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class EmailMessage implements Serializable {

    private List<String> emails;
    private EmailType type;

    private String auctionId;

    private Map<String, Object> data;
}
