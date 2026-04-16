@echo off
echo ============================================
echo Instalando dependencias de autenticacao...
echo ============================================

cd backend
call npm install jsonwebtoken bcryptjs
call npm install -D @types/jsonwebtoken @types/bcryptjs

cd ..\frontend
call npm install jose

echo.
echo ============================================
echo Instalacao concluida!
echo Execute: npx prisma db push
echo ============================================
pause
