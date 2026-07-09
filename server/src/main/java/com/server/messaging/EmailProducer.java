package com.server.messaging;

import com.server.configuration.RabbitMQConfig;
import com.server.dto.rabbitMQ.EmailMessage;
import lombok.RequiredArgsConstructor;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class EmailProducer {

    private final RabbitTemplate rabbitTemplate;

    public void sendDailyDigest(EmailMessage message) {
        rabbitTemplate.convertAndSend(
                RabbitMQConfig.EXCHANGE,
                RabbitMQConfig.DAILY_ROUTING_KEY,
                message
        );
    }

    public void sendAuctionReminder(EmailMessage message) {
        rabbitTemplate.convertAndSend(
                RabbitMQConfig.EXCHANGE,
                RabbitMQConfig.REMIND_ROUTING_KEY,
                message
        );
    }
}