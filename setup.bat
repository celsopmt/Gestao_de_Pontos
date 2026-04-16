@echo off
echo ============================================
echo  Sistema de Gestao de Ponto - Setup
echo ============================================
echo.

echo [1/4] Instalando dependencias do Backend...
cd backend
call npm install
echo.

echo [2/4] Gerando cliente Prisma...
call npx prisma generate
echo.

echo [3/4] Instalando dependencias do Frontend...
cd ..\frontend
call npm install
echo.

echo [4/4] Setup concluido!
echo.
echo ============================================
echo  PROXIMO PASSO:
echo  1. Suba o PostgreSQL: docker compose up -d
echo  2. Execute as migracoes: cd backend ^&^& npx prisma migrate dev --name init
echo  3. Execute o seed: npx ts-node prisma/seed.ts
echo  4. Inicie o backend: npm run dev
echo  5. Em outro terminal, inicie o frontend: cd frontend ^&^& npm run dev
echo ============================================
cd ..
pause
