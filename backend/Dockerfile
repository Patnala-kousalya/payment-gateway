FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

EXPOSE 8000

CMD ["sh", "-c", "node src/migrations/init.js && node src/migrations/create_payments.js && npm run dev"]
