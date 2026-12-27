# Stage 1: Build React / Vite Frontend
FROM node:20-alpine AS frontend-build
WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ ./
ARG VITE_API_BASE_URL=""
ENV VITE_API_BASE_URL=$VITE_API_BASE_URL
RUN npm run build

# Stage 2: Build Spring Boot Backend (embedding compiled frontend)
FROM maven:3.8.8-eclipse-temurin-17-alpine AS backend-build
WORKDIR /app/backend
COPY backend/pom.xml ./
RUN mvn dependency:go-offline -B
COPY backend/src ./src
COPY --from=frontend-build /app/frontend/dist ./src/main/resources/static
RUN mvn clean package -DskipTests

# Stage 3: Production JRE Runtime (includes Node.js & Python 3 for Coding Lab)
FROM eclipse-temurin:17-jre-alpine
WORKDIR /app
RUN apk add --no-cache nodejs python3 && ln -sf /usr/bin/python3 /usr/bin/python
COPY --from=backend-build /app/backend/target/backend-0.0.1-SNAPSHOT.jar app.jar

EXPOSE 8080

ENTRYPOINT ["java", "-jar", "app.jar"]
