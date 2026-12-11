FROM node:22-alpine

WORKDIR /app

COPY package*.json ./

RUN npm ci

COPY . .

RUN npm run build

RUN npm install --global serve

EXPOSE 2000

CMD ["serve", "-s", "dist", "-l", "2000"]
#-s: single-page application mode, for React routes
#dist: dir where the production files existes 