# Inventory & Order Management System

StockFlow is a production-ready, containerized full-stack Inventory and Order Management System designed for businesses to manage products, customer directory, and order flows with automatic stock transactions.

## Tech Stack
*   **Backend**: Python, FastAPI, SQLAlchemy ORM, Pydantic validations
*   **Frontend**: React (Vite), Lucide Icons, glassmorphism UI styled in Vanilla CSS
*   **Database**: PostgreSQL 15
*   **Orchestration**: Docker, Docker Compose

---

## Key Features & Business Rules
1.  **Product SKU Uniqueness**: Product SKU codes are validated both at API schemas and DB constraints, preventing duplicate products.
2.  **Customer Email Uniqueness**: Enforces unique customer emails on signup.
3.  **Inventory Stock Checks**: Orders cannot be placed if requested item quantities exceed available stock.
4.  **Automatic Stock Reduction**: Creating an order immediately decrements the quantity of products in stock in a single database transaction.
5.  **Stock Restoration on Deletion**: Deleting (cancelling) an order automatically restores the corresponding product quantities back to the inventory.
6.  **Automatic Backend Calculation**: Order total amounts are computed securely on the backend using active product prices.

---

## Directory Structure
```text
.
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── database.py   # Connection pool & DB session helper
│   │   ├── models.py     # SQLAlchemy DB entities
│   │   ├── schemas.py    # Pydantic validation models
│   │   ├── crud.py       # DB business logic transactions
│   │   └── main.py       # FastAPI routing endpoints
│   ├── Dockerfile
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Products.jsx
│   │   │   ├── Customers.jsx
│   │   │   └── Orders.jsx
│   │   ├── App.jsx
│   │   ├── index.css     # Premium UI theme stylesheets
│   │   └── main.jsx
│   ├── Dockerfile
│   └── index.html
├── docker-compose.yml
└── README.md
```

---

## Local Setup Instructions

### Prerequisites
*   [Docker Desktop](https://www.docker.com/products/docker-desktop/) installed and running.
*   [Git](https://git-scm.com/) (optional, for code versioning).

### Run with Docker Compose
To build and launch the entire application, execute the following command in the project root:

```bash
docker-compose up --build
```

This launches three services:
1.  **PostgreSQL Database (`stockflow-db`)**: Runs on port `5432` internally.
2.  **FastAPI Backend (`stockflow-backend`)**: Runs on port `8000`. You can inspect the interactive OpenAPI documentation at [http://localhost:8000/docs](http://localhost:8000/docs).
3.  **React Frontend (`stockflow-frontend`)**: Served via Nginx on port `80`. Access the app at [http://localhost](http://localhost).

---

## API Documentation

### Products (`/products`)
*   `POST /products` - Register a new product.
*   `GET /products` - Fetch all products.
*   `GET /products/{id}` - Fetch details of a product.
*   `PUT /products/{id}` - Update product fields.
*   `DELETE /products/{id}` - Delete a product.

### Customers (`/customers`)
*   `POST /customers` - Create customer profile.
*   `GET /customers` - List all customers.
*   `GET /customers/{id}` - Fetch single customer profile.
*   `DELETE /customers/{id}` - Remove customer (cascades order deletion).

### Orders (`/orders`)
*   `POST /orders` - Create a multi-item order (calculates total and reduces inventory).
*   `GET /orders` - Fetch list of placed orders.
*   `GET /orders/{id}` - Fetch detailed invoice of an order.
*   `DELETE /orders/{id}` - Cancel/Delete order (restores inventory).

### Dashboard (`/dashboard/stats`)
*   `GET /dashboard/stats` - Fetch total counts and list of low stock items.

---

## Deployment Guide

### Backend & Database (e.g. Render / Railway)
1.  Spin up a managed PostgreSQL database.
2.  Deploy the python service from the `backend/` folder.
3.  Set the environment variable `DATABASE_URL` to point to your hosted database instance.

### Frontend (e.g. Vercel / Netlify)
1.  Configure a new static web app linked to the root or `frontend/` folder.
2.  Set the build command to `npm run build` and output directory to `dist`.
3.  Add the environment variable `VITE_API_URL` set to the live URL of your deployed backend.
