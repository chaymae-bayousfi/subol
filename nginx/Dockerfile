FROM nginx:alpine

RUN apk add --no-cache openssl

COPY nginx.conf /etc/nginx/conf.d/default.conf

COPY generate-certs.sh /generate-certs.sh

RUN sed -i 's/\r$//' /generate-certs.sh \
    && chmod +x /generate-certs.sh

CMD ["/generate-certs.sh"]