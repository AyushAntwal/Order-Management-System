# Stage 1: Build the React application
FROM node:20-alpine AS build

WORKDIR /frontend

# Copy dependency definitions
COPY package*.json /frontend/

# Install dependencies
RUN npm install

# Copy application source
COPY . /frontend/

# Build configuration env (passed during build, or falls back to backend container default)
ARG VITE_API_URL
ENV VITE_API_URL=${VITE_API_URL}

# Run the build script
RUN npm run build

# Stage 2: Serve production assets via Nginx
FROM nginx:1.25-alpine

# Copy built assets from builder stage
COPY --from=build /frontend/dist /usr/share/nginx/html

# Expose Nginx port
EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
