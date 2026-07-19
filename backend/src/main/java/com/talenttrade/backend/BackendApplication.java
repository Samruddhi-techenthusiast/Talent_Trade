package com.talenttrade.backend;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableAsync;

@SpringBootApplication
@EnableAsync
/*
 * @EnableAsync activates Spring's annotation-driven async processing.
 * Required for @Async on EmailServiceImpl — without it, email sending
 * blocks the HTTP thread during the SMTP handshake (1-3 seconds).
 * With it, Spring executes @Async methods on a background thread pool
 * so HTTP responses return immediately.
 */
public class BackendApplication {

    public static void main(String[] args) {
        SpringApplication.run(BackendApplication.class, args);
    }
}
