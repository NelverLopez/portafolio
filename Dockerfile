# Multi-stage Dockerfile for building the Vite React app with Node 20
# Optimizado para despliegue en el panel de despliegue
# Stage 1: builder
FROM node:20-alpine AS builder
WORKDIR /app

# Install dependencies (full install because we need devDeps for the build)
COPY package.json package-lock.json* ./
# Use npm install here so the container can install deps even if package-lock.json
# is out of sync with package.json (avoids CI failure during remote builds).
RUN npm install

# Copy the rest of the app and build
COPY . .

# Build arguments for environment variables needed at build time
# el panel de despliegue will inject these automatically
ARG VITE_N8N_WEBHOOK_URL
ENV VITE_N8N_WEBHOOK_URL=$VITE_N8N_WEBHOOK_URL

RUN npm run build

# Stage 2: production image serving static files with nginx
FROM node:20-slim AS runner
WORKDIR /app

# Install only production dependencies
COPY package.json package-lock.json* ./
# Install only production dependencies in the final image. Use npm install
# rather than npm ci to avoid lockfile mismatch errors during remote builds.
RUN npm install --omit=dev

# Copy the built static site and the small server that will serve it
COPY --from=builder /app/dist ./dist
COPY server ./server

# Listen on the platform-assigned port (el panel de despliegue provides PORT env variable)
# Default to 3000 if PORT is not set (for local testing)
ENV PORT=3000
EXPOSE 3000

# Start the Node/Express server which reads process.env.PORT
# el panel de despliegue will automatically set PORT to the correct value
CMD ["node", "server/index.js"]
