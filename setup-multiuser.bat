@echo off
echo ============================================
echo SETUP COMPLETO - SISTEMA MULTI-USUARIO
echo ============================================
echo.

echo [1/5] Instalando dependencias do Backend...
cd backend
call npm install jsonwebtoken bcryptjs
call npm install -D @types/jsonwebtoken @types/bcryptjs
echo.

echo [2/5] Instalando dependencias do Frontend...
cd ..\frontend
call npm install jose
echo.

echo [3/5] Gerando Prisma Client...
cd ..\backend
call npx prisma generate
echo.

echo [4/5] Atualizando banco de dados...
echo ATENCAO: Isso ira recriar o banco de dados!
echo Se ja tem dados, faca backup antes!
set /p CONFIRMA="Deseja continuar? (S/N): "
if /i "%CONFIRMA%"=="S" (
    call npx prisma db push
    echo.
    echo Banco de dados atualizado com sucesso!
) else (
    echo.
    echo Pulando atualizacao do banco...
)
echo.

echo [5/5] Setup concluido!
echo.
echo ============================================
echo PROXIMOS PASSOS:
echo ============================================
echo.
echo 1. Inicie o Backend:
echo    cd backend
echo    npm run dev
echo.
echo 2. Inicie o Frontend (outro terminal):
echo    cd frontend
echo    npm run dev
echo.
echo 3. Acesse http://localhost:3000
echo    - Voce sera redirecionado para /login
echo    - Clique em "Cadastre-se" para criar conta
echo.
echo 4. Para deploy em producao:
echo    Consulte GUIA_DEPLOY.md
echo.
echo ============================================
pause
