# Image de production : construite par .github/workflows/deploy.yml, lancée par Scaleway Serverless Containers.

# Miroir Google de Docker Hub : le runner GitHub se voit refuser docker.io (401) depuis le 16 décembre 2026.
FROM mirror.gcr.io/library/node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
# Identifiant Google Analytics, inscrit dans les pages au build (donc public). Vide : pas de mesure d'audience.
ARG NEXT_PUBLIC_GA_ID=""
ENV NEXT_TELEMETRY_DISABLED=1 NEXT_PUBLIC_GA_ID=$NEXT_PUBLIC_GA_ID
RUN npm run build

FROM mirror.gcr.io/library/node:24-alpine
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 PORT=8080 HOSTNAME=0.0.0.0
# Conteneur de 512 Mo (deploy.yml) : le tas de Node est plafonné pour ne pas le dépasser.
ENV NODE_OPTIONS=--max-old-space-size=384
# Le serveur autonome ne copie ni public/ ni .next/static : on les ajoute à la main.
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
COPY --from=build --chown=node:node /app/public ./public
USER node
EXPOSE 8080
CMD ["node", "server.js"]
