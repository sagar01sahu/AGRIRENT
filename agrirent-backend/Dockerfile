# Multi-stage Dockerfile: Builds and runs AgriRent Monolith in one single step
FROM maven:3.9.9-eclipse-temurin-21-alpine AS builder
WORKDIR /build

# Copy Maven POMs
COPY pom.xml .
COPY common-lib/pom.xml common-lib/pom.xml
COPY agrirent-core/pom.xml agrirent-core/pom.xml

# Copy module source code
COPY common-lib common-lib
COPY agrirent-core agrirent-core

# Build application
RUN mvn clean package -DskipTests

# Runtime Stage
FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
COPY --from=builder /build/agrirent-core/target/agrirent-core-*.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-Xms256m", "-Xmx512m", "-jar", "app.jar"]
