# Board Service - Collaborative Todo Application

This is the Board Service microservice built with NestJS for the Collaborative Todo/Kanban application.

## Features

- **Board Management**: Create, read, update, and delete boards
- **Column Management**: Manage board columns with WIP limits and positioning
- **Member Management**: Add/remove members with role-based permissions
- **Permission System**: Owner, Admin, Member, and Viewer roles
- **PostgreSQL Database**: Reliable relational database for board data
- **TypeORM Integration**: Type-safe database operations
- **Validation**: Request validation using class-validator

## Architecture

This service is part of a microservices architecture and handles:

- Board CRUD operations
- Column management
- Team member permissions
- Board settings and configuration

## Prerequisites

- Node.js (v18 or higher)
- PostgreSQL (v14 or higher)
- npm or yarn

## Installation

1. Install dependencies:

```bash
npm install
```

2. Create `.env` file:

```bash
cp .env.example .env
```

3. Update `.env` with your database credentials:

```env
PORT=3001
NODE_ENV=development

DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_DATABASE=board_service

JWT_SECRET=your-secret-key-here
JWT_EXPIRATION=24h
```

4. Create the database:

```bash
createdb board_service
```

## Running the Service

### Development mode

```bash
npm run start:dev
```

### Production mode

```bash
npm run build
npm run start:prod
```

## API Endpoints

### Boards

- `POST /api/v1/boards` - Create a new board
- `GET /api/v1/boards` - Get all boards for user
- `GET /api/v1/boards/:id` - Get board by ID
- `PUT /api/v1/boards/:id` - Update board
- `DELETE /api/v1/boards/:id` - Delete board

### Columns

- `POST /api/v1/boards/:boardId/columns` - Create column
- `PUT /api/v1/boards/:boardId/columns/:columnId` - Update column
- `DELETE /api/v1/boards/:boardId/columns/:columnId` - Delete column

### Members

- `GET /api/v1/boards/:boardId/members` - Get board members
- `POST /api/v1/boards/:boardId/members` - Add member to board
- `PUT /api/v1/boards/:boardId/members/:memberId` - Update member role
- `DELETE /api/v1/boards/:boardId/members/:memberId` - Remove member

## Example Requests

### Create a Board

```bash
curl -X POST http://localhost:3001/api/v1/boards \
  -H "Content-Type: application/json" \
  -d '{
    "name": "My Project Board",
    "description": "Project management board",
    "isPublic": false
  }'
```

### Create a Column

```bash
curl -X POST http://localhost:3001/api/v1/boards/{boardId}/columns \
  -H "Content-Type: application/json" \
  -d '{
    "name": "To Do",
    "position": 0,
    "color": "#FF6B6B"
  }'
```

### Add a Member

```bash
curl -X POST http://localhost:3001/api/v1/boards/{boardId}/members \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "user-uuid-here",
    "role": "member"
  }'
```

## Database Schema

### Boards Table

- `id` (UUID, PK)
- `name` (VARCHAR)
- `description` (TEXT)
- `owner_id` (UUID)
- `is_public` (BOOLEAN)
- `settings` (JSONB)
- `created_at`, `updated_at`

### Board Columns Table

- `id` (UUID, PK)
- `board_id` (UUID, FK)
- `name` (VARCHAR)
- `position` (INT)
- `wip_limit` (INT)
- `color` (VARCHAR)
- `created_at`, `updated_at`

### Board Members Table

- `id` (UUID, PK)
- `board_id` (UUID, FK)
- `user_id` (UUID)
- `role` (ENUM: owner, admin, member, viewer)
- `permissions` (JSONB)
- `created_at`, `updated_at`

## Role-Based Permissions

- **Owner**: Full access to everything including deletion
- **Admin**: Can manage board, columns, and members
- **Member**: Can view and update board and columns
- **Viewer**: Read-only access

## Development

### Project Structure

```
src/
├── boards/
│   ├── dto/              # Data Transfer Objects
│   ├── entities/         # TypeORM Entities
│   ├── boards.controller.ts
│   ├── boards.service.ts
│   └── boards.module.ts
├── app.module.ts
└── main.ts
```

### Building

```bash
npm run build
```

### Linting

```bash
npm run lint
```

## Integration with Other Services

This service is designed to work with:

- **Auth Service**: Validates JWT tokens for authentication
- **Task Service**: Boards contain tasks managed by the Task Service
- **Message Broker**: Publishes events for board changes
- **WebSocket Gateway**: Real-time updates for collaborative features

## Next Steps

To complete the microservices architecture:

1. **Add JWT Authentication Guard**: Validate tokens from Auth Service
2. **Add Message Broker**: RabbitMQ/Kafka integration for events
3. **Add WebSocket Support**: Real-time board updates
4. **Add Caching**: Redis for frequently accessed boards
5. **Add API Documentation**: Swagger/OpenAPI integration
6. **Add Tests**: Unit and integration tests

## License

ISC
