# Maru Ghar — static web build (Firebase Hosting directory served from www/)
FROM node:22-alpine

# Keep the OS packages on the current patched Alpine release.
RUN echo "os-refresh 2026-12-07" && apk upgrade --no-cache

WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3000

COPY server.cjs ./server.cjs
COPY www ./www

# Run as the unprivileged built-in node user.
RUN chown -R node:node /app
USER node

EXPOSE 3000
CMD ["node", "server.cjs"]
