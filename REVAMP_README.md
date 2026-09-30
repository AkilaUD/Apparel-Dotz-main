# Apparel Dotz — split application

The new application lives in `backend/` and `frontend/`. The original Blazor app remains in the repository for reference.

## Local development

Backend:

```powershell
cd backend
dotnet restore --ignore-failed-sources
dotnet ef database update
dotnet run
```

Frontend:

```powershell
cd frontend
copy .env.example .env
npm install
npm run dev
```

The API Swagger page is available at `/swagger`, the health endpoint is `/health`, and the React app runs at `http://localhost:5173`.

The development admin account is configured in `backend/appsettings.json`. Change it before using a shared or production environment. Override `Admin__Email`, `Admin__Password`, `Jwt__Key`, and `ConnectionStrings__DefaultConnection` with environment variables in production.

## Docker

```powershell
docker compose up --build
```

The compose file starts SQL Server, the API on port 8080, and the React frontend on port 5173.

## API areas

Public reads/submissions use `/api/products`, `/api/collections`, `/api/jobs`, `/api/contact`, and `/api/talent`. Authentication uses `/api/auth`. Admin mutations require a JWT with the `Admin` role.
