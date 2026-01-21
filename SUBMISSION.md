# Payment Gateway Submission

## Features Implemented
✔ API Authentication using API Key + Secret  
✔ Create Payment  
✔ Capture Payment  
✔ PostgreSQL Migration  
✔ Dashboard (Payments + Webhooks + Config)  
✔ Hosted Checkout Page  
✔ Merchant Credential System  

## How to Run
docker-compose up --build

Frontend:
dashboard/index.html
checkout/index.html

Backend:
http://localhost:8000

## Testing Endpoints
GET /api/v1/me  
POST /api/v1/payments  
POST /api/v1/payments/:id/capture  

## Credentials
X-Api-Key: key_test_abc123  
X-Api-Secret: secret_test_xyz789  

## Database
PostgreSQL 15
payments table
merchants table

## Final Result
Payment flow:
create → success → capture → stored in DB
