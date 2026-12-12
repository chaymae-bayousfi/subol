FROM node:22-alpine

WORKDIR /app

COPY package*.json ./

RUN npm ci

COPY . .

# Generate Prisma Client
RUN DATABASE_URL="postgresql://user:password@localhost:5432/subol" npx prisma generate

# Build NestJS application
RUN npm run build

EXPOSE 3000

CMD ["sh", "-c", "npx prisma migrate dev --name init && npx prisma migrate deploy &&  npm run start:prod"]
