#!/bin/bash
echo "Checking prerequisites..."

# Check Node.js
if ! command -v node >/dev/null 2>&1; then
 echo "❌ Node.js is required but not installed."
 echo "   Download from: https://nodejs.org"
 exit 1
fi

# Check Docker
if ! command -v docker >/dev/null 2>&1; then
 echo "❌ Docker is required but not installed."
 echo "   Download from: https://docker.com/products/docker-desktop"
 exit 1
fi

# Check pnpm
if ! command -v pnpm >/dev/null 2>&1; then
 echo "pnpm not found. Installing..."
 npm install -g pnpm
fi

echo "✓ All prerequisites installed"
echo ""
echo "Setting up Arrakis Spice..."

# Install dependencies
pnpm install

# Create .env
if [ ! -f .env ]; then
 cp .env.example .env
 echo ""
 echo "⚠️  ACTION REQUIRED:"
 echo "   Edit .env and add your OPENAI_API_KEY"
 echo "   Get one from: https://platform.openai.com/api-keys"
 echo ""
 read -p "Press Enter after adding your API key..."
fi

# Start databases
cd ../docker && docker-compose up -d && cd ..
echo "Waiting for databases to start..."
sleep 5

# Setup database
cd packages/shared
export DATABASE_URL="postgresql://postgres:spice123@localhost:5432/arrakis_spice"
npx prisma migrate dev --name init
cd ../..

echo ""
echo "✓ Setup complete!"
echo ""
echo "Run 'Go to the root folder and run pnpm run dev:all' to start the application."
echo "Then open http://localhost:5173"