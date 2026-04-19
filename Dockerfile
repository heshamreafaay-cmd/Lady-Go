# Stage 1: Build
FROM node:20-slim AS builder

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy source code
COPY . .

# Build the application
RUN npm run build

# Stage 2: Production
FROM node:20-slim

WORKDIR /app

# Install production dependencies only
COPY package*.json ./
RUN npm install --omit=dev

# Copy built assets from builder
COPY --from=builder /app/dist ./dist

# Install a simple static server if it's a SPA, 
# or copy server.ts if it's fullstack.
# Since this is a React/Vite app, we'll use 'serve' or just serve the dist folder.
RUN npm install -g serve

EXPOSE 3000

# Start command
CMD ["serve", "-s", "dist", "-l", "3000"]
