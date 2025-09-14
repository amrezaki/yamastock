package com.yama.backend.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import java.nio.file.Paths;

@Configuration
public class WebConfig implements WebMvcConfigurer {

    @Value("${file.upload-dir:uploads}")
    private String uploadDir;

    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/**")
                .allowedOrigins(
                    "http://localhost:3000",
                    "http://localhost:8081", 
                    "http://localhost:19006",
                    "http://localhost:19000",
                    "http://localhost:19001",
                    "http://localhost:19002",
                    "http://192.168.1.16:8081",
                    "http://192.168.1.16:19006",
                    "http://192.168.1.16:19000",
                    "http://192.168.1.16:19001",
                    "http://192.168.1.16:19002",
                    "exp://localhost:19000",
                    "exp://localhost:19001",
                    "exp://localhost:19002",
                    "exp://192.168.1.16:19000",
                    "exp://192.168.1.16:19001",
                    "exp://192.168.1.16:19002",
                    "https://admin.yama-sn.com",
                    "https://api.yama-sn.com",
                    "https://yama-sn.com",
                    "http://admin.yama-sn.com",
                    "http://api.yama-sn.com",
                    "http://yama-sn.com"
                )
                .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS")
                .allowedHeaders("*")
                .allowCredentials(true)
                .maxAge(3600);
    }

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        String absolutePath = Paths.get(uploadDir).toAbsolutePath().toUri().toString();
        registry.addResourceHandler("/uploads/**")
                .addResourceLocations(absolutePath);
    }
}
