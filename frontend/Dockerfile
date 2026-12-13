# Stage 1 - build the Angular app with Node.js
FROM node:22-slim AS build
WORKDIR /app

# Install dependencies first to benefit from Docker layer caching
COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run build -- --configuration production

# Stage 2 - serve only the built files with Nginx (no Node.js in the final image)
FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist/frontend/browser /usr/share/nginx/html
EXPOSE 80
