import React from 'react';

export default function App() {
  const backendInfo = {
    platform: "AGRIRENT Cloud-Native Backend",
    runtime: "Java 21 • Spring Boot 3.3.4 • Spring Cloud 2023.0.3",
    architecture: "Microservices (Eureka Registry + Spring Cloud Gateway)",
    status: "READY_FOR_POSTMAN_TESTING",
    frontendUi: "DISABLED_AS_REQUESTED",
    apiGatewayUrl: "http://localhost:8080",
    dockerAllInOne: "docker build -t agrirent-all-in-one . && docker run -p 8080:8080 agrirent-all-in-one",
    modules: [
      { name: "api-gateway", port: 8080, routePrefix: "/api/v1/*" },
      { name: "eureka-server", port: 8761, routePrefix: "/eureka" },
      { name: "auth-service", port: 8081, routePrefix: "/api/v1/auth" },
      { name: "zone-service", port: 8082, routePrefix: "/api/v1/zone" },
      { name: "catalog-service", port: 8083, routePrefix: "/api/v1/catalog" },
      { name: "order-service", port: 8084, routePrefix: "/api/v1/order" },
      { name: "marketplace-service", port: 8085, routePrefix: "/api/v1/marketplace" },
      { name: "payment-service", port: 8086, routePrefix: "/api/v1/payment" },
      { name: "vendor-service", port: 8087, routePrefix: "/api/v1/vendor" },
      { name: "notification-service", port: 8088, routePrefix: "/api/v1/notification" },
      { name: "advisory-service", port: 8089, routePrefix: "/api/v1/advisory" },
      { name: "ai-service", port: 8090, routePrefix: "/api/v1/ai" }
    ]
  };

  return (
    <div className="min-h-screen bg-black text-emerald-400 font-mono p-6">
      <pre className="text-xs md:text-sm whitespace-pre-wrap leading-relaxed">
        {JSON.stringify(backendInfo, null, 2)}
      </pre>
    </div>
  );
}
