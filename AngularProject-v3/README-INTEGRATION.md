# ShopVerse Angular — Backend Integration Guide

## What changed

All mock/localStorage data has been replaced with real API calls to the .NET backend.

### Services updated
| Service | Before | After |
|---|---|---|
| `AuthService` | localStorage users + optional JWT | Full JWT auth via `POST /api/auth/login` and `POST /api/auth/register` |
| `ProductService` | Mock cache | `GET /api/products` with search, filter, pagination |
| `CategoryService` | localStorage | `GET /api/categories` |
| `OrderService` | Mock data | `GET/POST/PATCH /api/orders` |
| `BackendApiService` | Partial | All endpoints including Users, Dashboard stats |
| `AdminComponent` | Mixed mock + API | Fully backend: users, orders, products, dashboard stats |
| `CheckoutComponent` | Local order | `POST /api/orders` |

### New file
- `src/app/core/interceptors/auth.interceptor.ts` — auto-injects `Bearer <token>` on all requests

## Setup

### 1. Start the backend
```bash
cd ShopVerseAPI
dotnet run
# API will be at http://localhost:5050
# Swagger at http://localhost:5050/swagger
```

### 2. Start the frontend
```bash
cd AngularProject-v3
npm install
npm start
# App at http://localhost:4200
```

### 3. Demo accounts
| Role  | Email                   | Password  |
|-------|-------------------------|-----------|
| Admin | admin@shopverse.com     | admin123  |
| User  | rabie@shopverse.com     | user123   |
| User  | ahmed@shopverse.com     | user123   |

## API Endpoints used

| Feature | Method | Endpoint |
|---|---|---|
| Login | POST | /api/auth/login |
| Register | POST | /api/auth/register |
| Products (list) | GET | /api/products?search=&categoryId=&page=&pageSize= |
| Product (single) | GET | /api/products/:id |
| Create product | POST | /api/products |
| Update product | PUT | /api/products/:id |
| Delete product | DELETE | /api/products/:id |
| Categories | GET | /api/categories |
| Orders (all/own) | GET | /api/orders |
| Place order | POST | /api/orders |
| Update order status | PATCH | /api/orders/:id/status |
| Delete order | DELETE | /api/orders/:id |
| Users (admin) | GET | /api/users |
| Update user status | PATCH | /api/users/:id/status |
| Delete user | DELETE | /api/users/:id |
| Dashboard stats | GET | /api/dashboard/stats |
