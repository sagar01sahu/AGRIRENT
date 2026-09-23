package com.agrirent;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableAsync;

@SpringBootApplication
@EnableAsync
public class AgrirentApplication {

    public static void main(String[] args) {
        SpringApplication.run(AgrirentApplication.class, args);
    }
}
