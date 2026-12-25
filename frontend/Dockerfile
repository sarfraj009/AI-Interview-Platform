# Build Stage
FROM node:20-alpine AS build
WORKDIR /app

# Copy lock files and install dependencies
COPY package*.json ./
RUN npm ci

# Copy client code and run Vite compiler
COPY . .
RUN npm run build

# Run Stage: Nginx HTTP host
FROM nginx:stable-alpine
COPY --from=build /app/dist /usr/share/nginx/html

# Expose Nginx default port
EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
