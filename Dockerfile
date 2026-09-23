# =========================================================================
# AGRIRENT: Root All-In-One Dockerfile
# Builds all Java 21 Spring Boot microservices and executes all modules
# in a single container orchestrated by run-all-modules.sh
# =========================================================================

FROM maven:3.9.9-eclipse-temurin-21-alpine AS builder
WORKDIR /build

# Copy backend pom and sources
COPY agrirent-backend/pom.xml .
COPY agrirent-backend/common-lib common-lib
COPY agrirent-backend/eureka-server eureka-server
COPY agrirent-backend/api-gateway api-gateway
COPY agrirent-backend/auth-service auth-service
COPY agrirent-backend/zone-service zone-service
COPY agrirent-backend/catalog-service catalog-service
COPY agrirent-backend/order-service order-service
COPY agrirent-backend/marketplace-service marketplace-service
COPY agrirent-backend/payment-service payment-service
COPY agrirent-backend/vendor-service vendor-service
COPY agrirent-backend/notification-service notification-service
COPY agrirent-backend/advisory-service advisory-service
COPY agrirent-backend/ai-service ai-service

# Build all modules
RUN mvn clean package -DskipTests

FROM eclipse-temurin:21-jre-alpine
WORKDIR /app

RUN apk add --no-cache bash curl
RUN mkdir -p /app/jars /app/logs

COPY --from=builder /build/eureka-server/target/eureka-server-*.jar /app/jars/eureka-server.jar
COPY --from=builder /build/api-gateway/target/api-gateway-*.jar /app/jars/api-gateway.jar
COPY --from=builder /build/auth-service/target/auth-service-*.jar /app/jars/auth-service.jar
COPY --from=builder /build/zone-service/target/zone-service-*.jar /app/jars/zone-service.jar
COPY --from=builder /build/catalog-service/target/catalog-service-*.jar /app/jars/catalog-service.jar
COPY --from=builder /build/order-service/target/order-service-*.jar /app/jars/order-service.jar
COPY --from=builder /build/marketplace-service/target/marketplace-service-*.jar /app/jars/marketplace-service.jar
COPY --from=builder /build/payment-service/target/payment-service-*.jar /app/jars/payment-service.jar
COPY --from=builder /build/vendor-service/target/vendor-service-*.jar /app/jars/vendor-service.jar
COPY --from=builder /build/notification-service/target/notification-service-*.jar /app/jars/notification-service.jar
COPY --from=builder /build/advisory-service/target/advisory-service-*.jar /app/jars/advisory-service.jar
COPY --from=builder /build/ai-service/target/ai-service-*.jar /app/jars/ai-service.jar

COPY agrirent-backend/run-all-modules.sh /app/run-all-modules.sh
RUN chmod +x /app/run-all-modules.sh

EXPOSE 8080 8761 8081 8082 8083 8084 8085 8086 8087 8088 8089 8090

ENV SPRING_PROFILES_ACTIVE=docker \
    EUREKA_URI=http://localhost:8761/eureka \
    DB_HOST=localhost \
    DB_PORT=5432 \
    DB_USERNAME=agrirent_admin \
    DB_PASSWORD=agrirent_secure_pass_2026 \
    REDIS_HOST=localhost \
    REDIS_PORT=6379 \
    REDIS_PASSWORD=agrirent_redis_pass_2026 \
    RABBITMQ_HOST=localhost \
    RABBITMQ_PORT=5672 \
    RABBITMQ_USERNAME=agrirent_guest \
    RABBITMQ_PASSWORD=agrirent_rabbit_pass_2026 \
    JWT_SECRET=agrirent_super_secure_secret_key_minimum_256_bits_length_string_12345

ENTRYPOINT ["/app/run-all-modules.sh"]
