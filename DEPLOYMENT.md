# Board Service - Deployment Guide

## Overview

This guide covers deploying the Board Service microservice to various environments.

## Table of Contents

1. [Local Development](#local-development)
2. [Docker Deployment](#docker-deployment)
3. [Production Deployment](#production-deployment)
4. [Environment Variables](#environment-variables)
5. [Database Migrations](#database-migrations)
6. [Monitoring & Logging](#monitoring--logging)

---

## Local Development

See [QUICKSTART.md](QUICKSTART.md) for detailed local setup instructions.

```bash
# Quick start
docker-compose up -d
npm install
npm run start:dev
```

---

## Docker Deployment

### Build Docker Image

Create `Dockerfile`:

```dockerfile
FROM node:18-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY --from=builder /app/dist ./dist

EXPOSE 3001

CMD ["node", "dist/main"]
```

### Build and Run

```bash
# Build image
docker build -t board-service:latest .

# Run container
docker run -d \
  --name board-service \
  -p 3001:3001 \
  -e DB_HOST=postgres \
  -e DB_PORT=5432 \
  -e DB_USERNAME=postgres \
  -e DB_PASSWORD=postgres \
  -e DB_DATABASE=board_service \
  board-service:latest
```

### Docker Compose (Full Stack)

```yaml
version: "3.8"

services:
  postgres:
    image: postgres:15-alpine
    environment:
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres
      POSTGRES_DB: board_service
    volumes:
      - postgres_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 10s
      timeout: 5s
      retries: 5

  board-service:
    build: .
    ports:
      - "3001:3001"
    environment:
      NODE_ENV: production
      PORT: 3001
      DB_HOST: postgres
      DB_PORT: 5432
      DB_USERNAME: postgres
      DB_PASSWORD: postgres
      DB_DATABASE: board_service
    depends_on:
      postgres:
        condition: service_healthy

volumes:
  postgres_data:
```

---

## Production Deployment

### Prerequisites

- Node.js 18+
- PostgreSQL 14+
- Process manager (PM2)
- Reverse proxy (Nginx)

### 1. Install Dependencies

```bash
npm ci --only=production
```

### 2. Build Application

```bash
npm run build
```

### 3. Configure Environment

Create `.env.production`:

```env
NODE_ENV=production
PORT=3001

DB_HOST=your-postgres-host
DB_PORT=5432
DB_USERNAME=your-db-user
DB_PASSWORD=your-secure-password
DB_DATABASE=board_service

JWT_SECRET=your-very-secure-secret-key
JWT_EXPIRATION=24h

CORS_ORIGIN=https://your-frontend-domain.com
```

### 4. Run with PM2

```bash
# Install PM2
npm install -g pm2

# Start service
pm2 start dist/main.js --name board-service

# Save PM2 configuration
pm2 save

# Setup auto-restart on reboot
pm2 startup
```

### 5. Nginx Configuration

```nginx
server {
    listen 80;
    server_name api.yourdomain.com;

    location /api/v1/boards {
        proxy_pass http://localhost:3001/api/v1/boards;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location /api/v1/health {
        proxy_pass http://localhost:3001/api/v1/health;
    }
}
```

---

## Environment Variables

### Required Variables

| Variable      | Description       | Example                       |
| ------------- | ----------------- | ----------------------------- |
| `NODE_ENV`    | Environment mode  | `development` or `production` |
| `PORT`        | Service port      | `3001`                        |
| `DB_HOST`     | PostgreSQL host   | `localhost`                   |
| `DB_PORT`     | PostgreSQL port   | `5432`                        |
| `DB_USERNAME` | Database user     | `postgres`                    |
| `DB_PASSWORD` | Database password | `secure_password`             |
| `DB_DATABASE` | Database name     | `board_service`               |

### Optional Variables

| Variable         | Description         | Default           |
| ---------------- | ------------------- | ----------------- |
| `JWT_SECRET`     | JWT signing key     | Required for auth |
| `JWT_EXPIRATION` | Token expiration    | `24h`             |
| `CORS_ORIGIN`    | Allowed CORS origin | `*`               |

---

## Database Migrations

### Development (Auto-Sync)

In development, TypeORM automatically syncs the schema:

```typescript
synchronize: configService.get("NODE_ENV") === "development";
```

### Production (Manual Migrations)

For production, disable auto-sync and use migrations:

1. Install TypeORM CLI:

```bash
npm install -g typeorm
```

2. Generate migration:

```bash
npm run typeorm migration:generate -- -n BoardChanges
```

3. Run migrations:

```bash
npm run typeorm migration:run
```

4. Revert if needed:

```bash
npm run typeorm migration:revert
```

---

## Monitoring & Logging

### Health Checks

```bash
# Basic health
curl http://localhost:3001/api/v1/health

# Readiness check
curl http://localhost:3001/api/v1/health/ready
```

### PM2 Monitoring

```bash
# View logs
pm2 logs board-service

# Monitor metrics
pm2 monit

# View status
pm2 status
```

### Application Logs

Logs are output to stdout/stderr. Configure log aggregation:

- **Development**: Console logs
- **Production**: Use log aggregation (ELK Stack, CloudWatch, etc.)

---

## Scaling

### Horizontal Scaling

Run multiple instances behind a load balancer:

```bash
# Start 4 instances with PM2
pm2 start dist/main.js -i 4 --name board-service
```

### Load Balancing

Use Nginx or a cloud load balancer:

```nginx
upstream board_service {
    least_conn;
    server 127.0.0.1:3001;
    server 127.0.0.1:3002;
    server 127.0.0.1:3003;
    server 127.0.0.1:3004;
}

server {
    location /api/v1/boards {
        proxy_pass http://board_service;
    }
}
```

### Database Connection Pooling

TypeORM handles connection pooling automatically. Configure in production:

```typescript
{
  type: 'postgres',
  // ... other config
  extra: {
    max: 20, // Maximum pool size
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 2000,
  }
}
```

---

## Security Checklist

- [ ] Use environment variables for sensitive data
- [ ] Enable HTTPS/TLS in production
- [ ] Set strong `JWT_SECRET`
- [ ] Configure CORS properly
- [ ] Use database connection encryption
- [ ] Enable rate limiting at API Gateway
- [ ] Keep dependencies updated
- [ ] Use secure session management
- [ ] Implement input validation (already included)
- [ ] Enable request logging

---

## Troubleshooting

### Service Won't Start

1. Check logs: `pm2 logs board-service`
2. Verify environment variables
3. Test database connection
4. Check port availability

### Database Connection Issues

1. Verify PostgreSQL is running
2. Check credentials in `.env`
3. Ensure database exists
4. Test connection: `psql -h $DB_HOST -U $DB_USERNAME -d $DB_DATABASE`

### Performance Issues

1. Check database indexes
2. Monitor query performance
3. Enable connection pooling
4. Consider Redis caching
5. Review PM2 cluster mode

---

## Backup & Recovery

### Database Backups

```bash
# Backup
pg_dump -h localhost -U postgres board_service > backup.sql

# Restore
psql -h localhost -U postgres board_service < backup.sql
```

### Automated Backups

Use cron or cloud provider tools:

```bash
# Daily backup at 2 AM
0 2 * * * pg_dump -h localhost -U postgres board_service > /backups/board_$(date +\%Y\%m\%d).sql
```

---

## Next Steps

1. Set up CI/CD pipeline
2. Configure monitoring (Prometheus/Grafana)
3. Implement log aggregation
4. Set up automated backups
5. Configure auto-scaling
6. Add health check automation
7. Implement blue-green deployment

For questions or issues, refer to:

- [README.md](README.md) - Detailed documentation
- [QUICKSTART.md](QUICKSTART.md) - Quick setup guide
- [ARCHITECTURE.md](ARCHITECTURE.md) - System architecture
