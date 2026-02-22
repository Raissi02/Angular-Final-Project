# ShopVerse .NET Backend — Setup Guide

## Prerequisites
- .NET 8 SDK → https://dotnet.microsoft.com/download/dotnet/8.0
- (Optional) EF Core CLI tools

---

## 1. Install EF Core CLI Tools
```bash
dotnet tool install --global dotnet-ef
```

## 2. Restore packages
```bash
cd ShopVerseAPI
dotnet restore
```

## 3. Create initial database migration
```bash
dotnet ef migrations add InitialCreate
```

## 4. Apply migration (creates shopverse.db SQLite file + seeds data)
```bash
dotnet ef database update
```

## 5. Run the API
```bash
dotnet run
```

API runs at:
- **http://localhost:5000**  or  **https://localhost:5001**
- **Swagger UI:** http://localhost:5001/swagger

---

## Default Users (seeded automatically)
| Email                    | Password   | Role  |
|--------------------------|------------|-------|
| admin@shopverse.com      | admin123   | admin |
| rabie@shopverse.com      | user123    | user  |
| ahmed@shopverse.com      | user123    | user  |

---

## API Endpoints

### Auth
| Method | URL                    | Auth     | Description         |
|--------|------------------------|----------|---------------------|
| POST   | /api/auth/login        | Public   | Login → get JWT     |
| POST   | /api/auth/register     | Public   | Register new user   |

### Products (Full CRUD)
| Method | URL                        | Auth     | Description              |
|--------|----------------------------|----------|--------------------------|
| GET    | /api/products              | Public   | List all (with filters)  |
| GET    | /api/products/{id}         | Public   | Get single product       |
| POST   | /api/products              | Admin    | Create product           |
| PUT    | /api/products/{id}         | Admin    | Update product           |
| DELETE | /api/products/{id}         | Admin    | Soft-delete product      |

### Categories
| Method | URL                        | Auth     | Description              |
|--------|----------------------------|----------|--------------------------|
| GET    | /api/categories            | Public   | List all categories      |
| GET    | /api/categories/{id}       | Public   | Get single category      |

### Orders (Full CRUD)
| Method | URL                            | Auth     | Description                        |
|--------|--------------------------------|----------|------------------------------------|
| GET    | /api/orders                    | User+    | My orders / all orders (admin)     |
| GET    | /api/orders/{id}               | User+    | Get single order                   |
| POST   | /api/orders                    | User+    | Create order                       |
| PATCH  | /api/orders/{id}/status        | User+    | Update status                      |
| DELETE | /api/orders/{id}               | Admin    | Delete order                       |

### Users (Admin)
| Method | URL                            | Auth     | Description               |
|--------|--------------------------------|----------|---------------------------|
| GET    | /api/users                     | Admin    | List all users            |
| GET    | /api/users/{id}                | Admin    | Get single user           |
| PATCH  | /api/users/{id}/status         | Admin    | Suspend / activate user   |
| DELETE | /api/users/{id}                | Admin    | Delete user               |

### Dashboard
| Method | URL                    | Auth     | Description                |
|--------|------------------------|----------|----------------------------|
| GET    | /api/dashboard/stats   | Admin    | Analytics & KPI stats      |

---

## Architecture
```
Angular → ApiService → HTTP → CORS → Controller → Service Layer → EF Core → SQLite
```

## Database Schema
```
Category (1) ─── (*) Product (*) ─── (*) OrderItem (*) ─── (1) Order (*) ─── (1) User
```
