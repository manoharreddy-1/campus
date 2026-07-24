package com.campusconnect.config;

import com.mongodb.ConnectionString;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.autoconfigure.mongo.MongoConnectionDetails;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class MongoConfig {

    private static final Logger log = LoggerFactory.getLogger(MongoConfig.class);

    @Bean
    public MongoConnectionDetails mongoConnectionDetails() {
        return new MongoConnectionDetails() {
            @Override
            public ConnectionString getConnectionString() {
                String resolvedUri = resolveMongoUri();
                log.info("Resolved MongoDB Connection String: {}", maskUri(resolvedUri));
                return new ConnectionString(resolvedUri);
            }
        };
    }

    private String resolveMongoUri() {
        // 1. Check common MongoDB environment variables in order of priority
        String[] possibleKeys = {
            "SPRING_DATA_MONGODB_URI",
            "MONGODB_URI",
            "MONGO_URI",
            "MONGO_URL"
        };

        for (String key : possibleKeys) {
            String value = System.getenv(key);
            if (value == null) {
                value = System.getProperty(key);
            }
            if (value != null) {
                String cleaned = cleanUri(value);
                if (isValidMongoUri(cleaned)) {
                    log.info("Successfully resolved valid MongoDB connection string from environment variable '{}'", key);
                    return cleaned;
                } else if (!cleaned.isEmpty()) {
                    log.warn("Environment variable '{}' is present but has an invalid MongoDB format: '{}'", key, maskUri(cleaned));
                }
            }
        }

        // 2. Fallback to default configured Atlas cluster if no valid environment variables are found
        String password = System.getenv("MONGODB_PASSWORD");
        if (password == null) {
            password = System.getProperty("MONGODB_PASSWORD", "password");
        }
        password = cleanUri(password);

        log.warn("No valid MongoDB connection string found in environment variables. Falling back to default Atlas cluster configuration.");
        return "mongodb+srv://admin:" + password + "@cluster0.djl5kmf.mongodb.net/campusnexus?retryWrites=true&w=majority&appName=Cluster0";
    }

    private String cleanUri(String uri) {
        if (uri == null) {
            return "";
        }
        uri = uri.trim();
        // Strip single or double quotes which are often accidentally wrapped around values on hosting services
        if (uri.startsWith("\"") && uri.endsWith("\"") && uri.length() > 1) {
            uri = uri.substring(1, uri.length() - 1);
        } else if (uri.startsWith("'") && uri.endsWith("'") && uri.length() > 1) {
            uri = uri.substring(1, uri.length() - 1);
        }
        return uri.trim();
    }

    private boolean isValidMongoUri(String uri) {
        return uri.startsWith("mongodb://") || uri.startsWith("mongodb+srv://");
    }

    private String maskUri(String uri) {
        if (uri == null || uri.isEmpty()) {
            return "";
        }
        // Mask passwords in the URI (e.g. mongodb+srv://user:password@host -> mongodb+srv://user:******@host)
        return uri.replaceAll("(?<=://[^:]+:)[^@]+(?=@)", "******");
    }
}
