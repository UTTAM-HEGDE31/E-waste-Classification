# Frontend multi-stage: build with Node, then serve with nginx

# 1) Build stage
FROM node:20-alpine AS build
WORKDIR /app
ARG VITE_BACKEND_URL
ENV VITE_BACKEND_URL=${VITE_BACKEND_URL}
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# 2) Run stage (nginx)
FROM nginx:1.27-alpine AS run
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
# Default nginx exposes 80
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]


