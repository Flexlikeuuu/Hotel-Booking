FROM node:20-alpine

WORKDIR /app

# Copy package files first for caching layers
COPY package*.json ./

RUN npm install --production

# Copy application source code
COPY . .

EXPOSE 5000

CMD ["node", "src/index.js"]

