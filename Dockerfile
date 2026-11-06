FROM nginx:1.27-alpine

RUN rm -rf /usr/share/nginx/html/*

COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY docker/index.html /usr/share/nginx/html/index.html

COPY build/app-release.apk /usr/share/nginx/html/sys-prestataire.apk

EXPOSE 80
