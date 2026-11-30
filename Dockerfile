FROM node:24-alpine AS build
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .

ARG APP_BASE_PATH=/
ARG VITE_APP_NAME=LinuxLab
ARG VITE_LINUX_DISTRO=debian
ARG VITE_LINUX_MEMORY_MIB=256
ARG VITE_RUNTIME_ASSET_BASE=
ARG VITE_WISP_URL=
ARG VITE_ENABLE_PLAYGROUND=true
ARG VITE_ENABLED_COURSES=
ENV APP_BASE_PATH=${APP_BASE_PATH} \
    VITE_APP_NAME=${VITE_APP_NAME} \
    VITE_LINUX_DISTRO=${VITE_LINUX_DISTRO} \
    VITE_LINUX_MEMORY_MIB=${VITE_LINUX_MEMORY_MIB} \
    VITE_RUNTIME_ASSET_BASE=${VITE_RUNTIME_ASSET_BASE} \
    VITE_WISP_URL=${VITE_WISP_URL} \
    VITE_ENABLE_PLAYGROUND=${VITE_ENABLE_PLAYGROUND} \
    VITE_ENABLED_COURSES=${VITE_ENABLED_COURSES}
RUN npm run assets && npm run build

FROM nginx:stable-alpine
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist/ /usr/share/nginx/html/
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s \
  CMD wget -q -O /dev/null http://127.0.0.1:8080/healthz || exit 1
EXPOSE 8080
