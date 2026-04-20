FROM node:18-alpine as backend-base

WORKDIR /app/backend
COPY backend/package*.json ./
RUN npm install --production

FROM python:3.11-slim as ml-base

WORKDIR /app/ml-service
COPY requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt

# Final stage - Backend
FROM node:18-alpine as backend

WORKDIR /app/backend
COPY --from=backend-base /app/backend/node_modules ./node_modules
COPY backend/ .
COPY backend/.env.example .env

EXPOSE 3000
CMD ["node", "api/server.js"]

# Final stage - ML Service
FROM python:3.11-slim as ml-service

WORKDIR /app/ml-service
COPY --from=ml-base /usr/local/lib/python3.11/site-packages /usr/local/lib/python3.11/site-packages
COPY ml-service/ .
COPY ml/ ../ml

EXPOSE 8000
CMD ["uvicorn", "app:app", "--host", "0.0.0.0", "--port", "8000"]
