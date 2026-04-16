# 🚀 Guia de Implementação e Deploy - Sistema Multi-Usuário

## 📋 Resumo das Alterações

O sistema foi completamente reformulado para suportar múltiplos usuários com:

### Backend
- ✅ Autenticação JWT com bcrypt
- ✅ Tabela User com relacionamentos para todos os dados
- ✅ Middleware de autenticação em todas as rotas
- ✅ Socket.IO com autenticação por token
- ✅ Dados 100% isolados por usuário

### Frontend
- ✅ Tela de Login e Registro
- ✅ Contexto de Autenticação (AuthContext)
- ✅ Proteção de rotas com AuthGuard
- ✅ Token JWT enviado em todas as requisições
- ✅ Botão de logout no header

---

## 🛠️ Passo a Passo para Rodar Localmente

### 1. Instalar Dependências

**No diretório raiz, execute:**
```bash
# Ou clique duas vezes em setup-auth.bat
cd backend
npm install jsonwebtoken bcryptjs
npm install -D @types/jsonwebtoken @types/bcryptjs

cd ../frontend
npm install jose
```

### 2. Atualizar o Banco de Dados

```bash
cd backend
npx prisma generate
npx prisma db push
```

> **IMPORTANTE:** Isso vai recriar o banco de dados com a nova estrutura de usuários.
> Se já tinha dados, faça backup antes!

### 3. Iniciar o Backend

```bash
cd backend
npm run dev
```

O backend vai rodar em: `http://localhost:3001`

### 4. Iniciar o Frontend

```bash
cd frontend
npm run dev
```

O frontend vai rodar em: `http://localhost:3000`

### 5. Acessar o Sistema

1. Abra `http://localhost:3000`
2. Você será redirecionado para `/login`
3. Clique em **"Cadastre-se"**
4. Crie sua conta com nome, email e senha (mínimo 6 caracteres)
5. Após o login, você terá acesso ao sistema completo

---

## 🌐 Deploy para Produção

### Opção 1: Railway (Backend) + Vercel (Frontend) - **RECOMENDADO**

#### Deploy do Backend no Railway

**1. Preparar o Repositório**
```bash
# Inicialize o git se ainda não tiver
git init
git add .
git commit -m "Sistema de Gestão de Pontos com Multi-Usuário"

# Crie um repositório no GitHub e faça push
git remote add origin https://github.com/seu-usuario/gestao-pontos.git
git push -u origin main
```

**2. Criar Projeto no Railway**
1. Acesse: https://railway.app/
2. Faça login com GitHub
3. Clique em **"New Project"**
4. Selecione **"Deploy from GitHub repo"**
5. Escolha seu repositório `gestao-pontos`

**3. Configurar o Railway**
1. Clique no serviço criado
2. Vá em **Settings** → **Root Directory**: defina como `backend`
3. Vá em **Variables** e adicione:
   ```
   NODE_ENV=production
   DATABASE_URL=file:./dev.db
   JWT_SECRET=generate-a-very-long-random-string-here
   FRONTEND_URL=https://seu-frontend.vercel.app
   PORT=3001
   ```

4. Para gerar um JWT_SECRET seguro, execute:
   ```bash
   node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
   ```

**4. Deploy**
- O Railway vai fazer deploy automaticamente
- Copie a URL gerada (ex: `https://gestao-pontos-backend-production.up.railway.app`)

---

#### Deploy do Frontend na Vercel

**1. Preparar o Frontend**
1. Acesse: https://vercel.com/
2. Faça login com GitHub
3. Clique em **"Add New Project"**
4. Importe seu repositório

**2. Configurar Build Settings**
- **Framework Preset**: Next.js
- **Root Directory**: `frontend`
- **Build Command**: `npm run build`
- **Output Directory**: `.next`

**3. Adicionar Variáveis de Ambiente**
```
NEXT_PUBLIC_API_URL=https://seu-backend-production.up.railway.app
NEXT_PUBLIC_SOCKET_URL=https://seu-backend-production.up.railway.app
```

> **IMPORTANTE:** Substitua pela URL do seu backend no Railway!

**4. Deploy**
- Clique em **"Deploy"**
- Aguarde o build (cerca de 2-3 minutos)
- Seu sistema estará disponível em: `https://seu-frontend.vercel.app`

---

### Opção 2: Render (Backend) + Vercel (Frontend)

#### Deploy do Backend no Render

**1. Criar Web Service**
1. Acesse: https://render.com/
2. Faça login com GitHub
3. Clique em **"New +"** → **"Web Service"**
4. Conecte seu repositório

**2. Configurações**
- **Name**: `gestao-pontos-backend`
- **Root Directory**: `backend`
- **Environment**: `Node`
- **Build Command**: `npm install && npx prisma generate && npm run build`
- **Start Command**: `npm start`

**3. Variáveis de Ambiente**
```
NODE_ENV=production
DATABASE_URL=file:./dev.db
JWT_SECRET=generate-a-very-long-random-string-here
FRONTEND_URL=https://seu-frontend.vercel.app
PORT=3001
```

**4. Deploy**
- Clique em **"Create Web Service"**
- Aguarde o deploy

---

### Opção 3: Tudo na Vercel (Serverless)

> ⚠️ **Nota:** SQLite não funciona bem na Vercel. Use PostgreSQL (Supabase, Neon, etc.)

**1. Migrar para PostgreSQL**

No `backend/prisma/schema.prisma`, altere:
```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}
```

**2. Criar banco PostgreSQL**
- Use Supabase (grátis): https://supabase.com/
- Ou Neon (grátis): https://neon.tech/

**3. Configure o DATABASE_URL**
```
DATABASE_URL="postgresql://user:password@host:5432/dbname"
```

**4. Deploy na Vercel**
- Siga os mesmos passos da Vercel acima
- Adicione DATABASE_URL nas variáveis de ambiente

---

## 🔧 Configurações de Segurança para Produção

### 1. JWT_SECRET Forte

NUNCA use o valor padrão. Gere um secreto:
```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

### 2. HTTPS Obrigatório

- Railway e Vercel já fornecem HTTPS automaticamente
- Certifique-se que FRONTEND_URL usa `https://`

### 3. CORS Configurado

No `backend/src/index.ts`, o CORS já está configurado para aceitar apenas o frontend:
```typescript
app.use(cors({ origin: process.env.FRONTEND_URL }));
```

### 4. SQLite vs PostgreSQL

- **Desenvolvimento**: SQLite é perfeito
- **Produção**: Use PostgreSQL para:
  - Múltiplas instâncias (Railway escala horizontalmente)
  - Dados persistentes em ambiente serverless
  - Melhor performance com muitos usuários

---

## 📊 Migração de Dados Existentes

Se você já tem dados no sistema antigo:

**1. Fazer Backup**
```bash
# No sistema antigo, exporte o backup
curl http://localhost:3001/api/backup/backup > backup_antigo.json
```

**2. Atualizar o Schema**
```bash
cd backend
npx prisma db push
```

**3. Criar Conta de Usuário**
- Registre uma conta normalmente pelo frontend
- Anote o `userId` criado

**4. Importar Dados (Manual)**
- Você precisará vincular os dados antigos ao `userId`
- Ou crie um script de migração personalizado

---

## 🧪 Testando Localmente

### 1. Criar Primeiro Usuário
```bash
# Via curl
curl -X POST http://localhost:3001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@test.com","password":"123456"}'
```

### 2. Fazer Login
```bash
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"123456"}'
```

Você receberá:
```json
{
  "user": { "id": "...", "name": "...", "email": "..." },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

### 3. Usar Token em Requisições
```bash
curl http://localhost:3001/api/workdays?month=4&year=2025 \
  -H "Authorization: Bearer SEU_TOKEN_AQUI"
```

---

## 🎯 Fluxo Completo de Deploy

```
1. Código no GitHub
       ↓
2. Railway detect push
       ↓
3. Backend build + deploy
       ↓
4. Copie URL do backend
       ↓
5. Vercel detect push
       ↓
6. Configure NEXT_PUBLIC_API_URL
       ↓
7. Frontend build + deploy
       ↓
8. Acesse https://seu-frontend.vercel.app
       ↓
9. Cadastre-se e use! 🎉
```

---

## 🐛 Troubleshooting

### "Token inválido" no frontend
- Verifique se o JWT_SECRET no backend é o mesmo usado para gerar o token
- Limpe localStorage do navegador e faça login novamente

### "Database not found" após deploy
- Execute `npx prisma db push` no servidor
- Ou delete o arquivo `dev.db` e execute `npx prisma db push` novamente

### CORS Error
- Verifique se FRONTEND_URL está correto no backend
- Em produção, deve ser `https://seu-frontend.vercel.app` (com https!)

### Socket.IO não conecta
- Verifique se NEXT_PUBLIC_SOCKET_URL aponta para o backend correto
- Em produção, deve usar `wss://` (WebSocket Secure)

---

## 📞 Suporte

Se precisar de ajuda:
1. Verifique os logs no Railway/Vercel
2. Teste localmente primeiro
3. Confirme todas as variáveis de ambiente
4. Verifique o console do navegador para erros

---

## ✅ Checklist Final

- [ ] Dependências instaladas (`jsonwebtoken`, `bcryptjs`, `jose`)
- [ ] Banco atualizado com `npx prisma db push`
- [ ] Backend rodando em localhost:3001
- [ ] Frontend rodando em localhost:3000
- [ ] Conta de usuário criada e testada
- [ ] JWT_SECRET forte configurado
- [ ] Deploy do backend (Railway/Render)
- [ ] Deploy do frontend (Vercel)
- [ ] Variáveis de ambiente configuradas em produção
- [ ] Teste completo de login/cadastro em produção
- [ ] Socket.IO funcionando em produção

---

**🎉 Parabéns! Seu sistema de Gestão de Pontos Multi-Usuário está pronto!**
