package com.travelmate.backend.config; // Adjust package to your project structure

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class WebConfig implements WebMvcConfigurer {

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        // This maps requests starting with /uploads/profile-images/ to a physical file system path
        // Adjust the "file:./" part if your 'uploads' folder is not directly in the project root
        registry.addResourceHandler("/uploads/profile-images/**")
                .addResourceLocations("file:./uploads/profile-images/");
    }
}