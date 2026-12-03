# BUILDMATES Craft API (Go + PostgreSQL)

## Setup
1. Copy `.env.example` to `.env` and fill in your PostgreSQL connection string:
   ```env
   PORT=8080
   DATABASE_URL=postgres://USER:PASSWORD@HOST:5432/DBNAME?sslmode=require
   JWT_SECRET=your-long-random-secret
   CORS_ORIGIN=http://localhost:3000
   ```
2. Run the server (migrations and initial hardware listings seed automatically on startup):
   ```bash
   go run ./cmd/server
   ```
3. In the Next.js root `.env.local`, point the frontend at the Go API:
   ```env
   NEXT_PUBLIC_CRAFT_API_URL=http://localhost:8080
   ```
