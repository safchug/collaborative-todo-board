# Quick Start Guide - Board Service

## Step 1: Start PostgreSQL

### Option A: Using Docker (Recommended)

```bash
docker-compose up -d
```

### Option B: Using Local PostgreSQL

Make sure PostgreSQL is running and create the database:

```bash
createdb board_service
```

## Step 2: Install Dependencies

```bash
npm install
```

## Step 3: Configure Environment

```bash
# Copy the example environment file
cp .env.example .env

# Edit .env with your configuration (optional if using defaults)
```

## Step 4: Start the Service

### Development Mode (with hot reload)

```bash
npm run start:dev
```

### Production Mode

```bash
npm run build
npm run start:prod
```

## Step 5: Test the API

Once the service is running, you should see:

```
🚀 Board Service is running on: http://localhost:3001/api/v1
```

### Test Health Endpoint

```bash
curl http://localhost:3001/api/v1/health
```

Expected response:

```json
{
  "status": "ok",
  "service": "board-service",
  "timestamp": "2025-12-23T...",
  "environment": "development"
}
```

### Create Your First Board

```bash
curl -X POST http://localhost:3001/api/v1/boards \
  -H "Content-Type: application/json" \
  -d '{
    "name": "My First Board",
    "description": "A test board",
    "isPublic": false
  }'
```

### Get All Boards

```bash
curl http://localhost:3001/api/v1/boards
```

### Create Columns

```bash
# Replace {boardId} with the ID from the board you created
curl -X POST http://localhost:3001/api/v1/boards/{boardId}/columns \
  -H "Content-Type: application/json" \
  -d '{
    "name": "To Do",
    "position": 0,
    "color": "#FF6B6B"
  }'

curl -X POST http://localhost:3001/api/v1/boards/{boardId}/columns \
  -H "Content-Type: application/json" \
  -d '{
    "name": "In Progress",
    "position": 1,
    "color": "#4ECDC4"
  }'

curl -X POST http://localhost:3001/api/v1/boards/{boardId}/columns \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Done",
    "position": 2,
    "color": "#95E1D3"
  }'
```

## Troubleshooting

### Database Connection Error

- Ensure PostgreSQL is running: `docker-compose ps` or check local PostgreSQL
- Verify credentials in `.env` match your PostgreSQL setup
- Check database exists: `psql -l | grep board_service`

### Port Already in Use

Change the PORT in `.env` file:

```env
PORT=3002
```

### TypeScript Errors

Rebuild the project:

```bash
npm run build
```

## Development Tips

### Watch Mode

The service runs in watch mode by default with `npm run start:dev`. Any changes to TypeScript files will automatically reload the service.

### Database Schema

The database schema is automatically created on first run (when `NODE_ENV=development`). TypeORM's `synchronize: true` option handles this.

### Viewing Logs

All logs appear in the terminal where you ran `npm run start:dev`.

### Stopping the Service

Press `Ctrl+C` in the terminal where the service is running.

### Stopping PostgreSQL (Docker)

```bash
docker-compose down
```

## Next Steps

1. Explore the API using the examples in `TESTING.http`
2. Read `ARCHITECTURE.md` to understand the overall system design
3. Review `README.md` for detailed documentation
4. Check `USER_STORIES.md` to see all planned features

## Need Help?

- Check the logs in your terminal
- Verify all dependencies are installed: `npm install`
- Ensure PostgreSQL is running and accessible
- Review the `.env` configuration
