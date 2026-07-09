package com.server.messaging;

import com.server.configuration.RabbitMQConfig;
import com.server.dto.rabbitMQ.EmailMessage;
import com.server.service.EmailService;
import lombok.RequiredArgsConstructor;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class EmailConsumer {

    private final EmailService emailService;

    @RabbitListener(queues = RabbitMQConfig.DAILY_QUEUE)
    public void handleEmailMessage(EmailMessage message) {
        if (message == null || message.getEmails() == null || message.getEmails().isEmpty()) {
            return;
        }

        for (String email : message.getEmails()) {
            emailService.sendDailyEmailAuction(email, message);
        }
    }

    @RabbitListener(queues = RabbitMQConfig.REMIND_QUEUE, concurrency = "3")
    public void handleReminderMessage(EmailMessage message) {
        if (message == null || message.getEmails() == null || message.getEmails().isEmpty()) {
            return;
        }

        for (String email : message.getEmails()) {
            emailService.sendAuctionReminderEmail(email, message);
        }
    }
}
