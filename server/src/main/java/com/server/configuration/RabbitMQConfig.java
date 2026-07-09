package com.server.configuration;

import org.springframework.amqp.core.Binding;
import org.springframework.amqp.core.BindingBuilder;
import org.springframework.amqp.core.Queue;
import org.springframework.amqp.core.QueueBuilder;
import org.springframework.amqp.core.TopicExchange;
import org.springframework.amqp.rabbit.connection.ConnectionFactory;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.amqp.support.converter.JacksonJsonMessageConverter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class RabbitMQConfig {

    public static final String EXCHANGE = "email.exchange";

    public static final String DAILY_QUEUE = "email.daily.queue";
    public static final String REMIND_QUEUE = "email.remind.queue";

    public static final String DAILY_ROUTING_KEY = "email.daily";
    public static final String REMIND_ROUTING_KEY = "email.remind";

    @Bean
    public Queue dailyQueue() {
        return QueueBuilder
                .durable(DAILY_QUEUE)
                .build();
    }

    @Bean
    public Queue remindQueue() {
        return QueueBuilder
                .durable(REMIND_QUEUE)
                .build();
    }

    @Bean
    public TopicExchange exchange() {
        return new TopicExchange(EXCHANGE);
    }

    @Bean
    public Binding dailyBinding(Queue dailyQueue, TopicExchange exchange) {
        return BindingBuilder
                .bind(dailyQueue)
                .to(exchange)
                .with(DAILY_ROUTING_KEY);
    }

    @Bean
    public Binding remindBinding(Queue remindQueue, TopicExchange exchange) {
        return BindingBuilder
                .bind(remindQueue)
                .to(exchange)
                .with(REMIND_ROUTING_KEY);
    }

    @Bean
    public JacksonJsonMessageConverter messageConverter() {
        return new JacksonJsonMessageConverter();
    }

    @Bean
    public RabbitTemplate rabbitTemplate(ConnectionFactory connectionFactory) {
        RabbitTemplate template = new RabbitTemplate(connectionFactory);
        template.setMessageConverter(messageConverter());
        return template;
    }
}
