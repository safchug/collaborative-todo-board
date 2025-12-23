#!/bin/bash

# Script to initialize the database for the Board Service

DB_HOST=${DB_HOST:-localhost}
DB_PORT=${DB_PORT:-5432}
DB_USER=${DB_USERNAME:-postgres}
DB_NAME=${DB_DATABASE:-board_service}

echo "🔧 Initializing database for Board Service..."

# Check if PostgreSQL is running
if ! pg_isready -h $DB_HOST -p $DB_PORT -U $DB_USER > /dev/null 2>&1; then
    echo "❌ PostgreSQL is not running on $DB_HOST:$DB_PORT"
    echo "💡 You can start PostgreSQL using: docker-compose up -d"
    exit 1
fi

# Check if database exists
if psql -h $DB_HOST -p $DB_PORT -U $DB_USER -lqt | cut -d \| -f 1 | grep -qw $DB_NAME; then
    echo "✅ Database '$DB_NAME' already exists"
else
    echo "📦 Creating database '$DB_NAME'..."
    createdb -h $DB_HOST -p $DB_PORT -U $DB_USER $DB_NAME
    echo "✅ Database created successfully"
fi

echo "🎉 Database initialization complete!"
echo ""
echo "Next steps:"
echo "  1. Update your .env file with database credentials"
echo "  2. Run: npm run start:dev"
