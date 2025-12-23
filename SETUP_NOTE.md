# Setup Note

## Database Configuration

✅ **Database Created Successfully!**

The `board_service` database has been created in your existing PostgreSQL container (`auth-postgres`).

### Current Setup

- **PostgreSQL Host**: localhost
- **PostgreSQL Port**: 5432
- **Database Name**: board_service
- **Container**: auth-postgres (shared with auth-service)

### No Need for Separate Docker Compose

Since you already have PostgreSQL running from the auth-service, the board-service will use the same PostgreSQL instance. The `board_service` database has been created and is ready to use.

### Start the Service

```bash
npm run start:dev
```

The service will connect to the existing PostgreSQL and create the necessary tables automatically.

### If You Want Separate PostgreSQL (Optional)

If you prefer to run a separate PostgreSQL for the board-service:

1. The docker-compose.yml is configured to use port 5433 to avoid conflicts
2. Update .env to use port 5433:
   ```
   DB_PORT=5433
   ```
3. Run: `docker-compose up -d`

But this is **not necessary** - the current setup works perfectly with the shared PostgreSQL.
