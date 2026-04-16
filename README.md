# 🗓️ Sistema de Calendário Online e Gestão de Ponto

Sistema completo para gestão de ponto, controle de jornadas, banco de horas, dias abonados e feriados.

**✨ NOVO: Sistema Multi-Usuário com Autenticação!**

Cada usuário tem seu próprio login e senha, com dados 100% isolados (workdays, feriados, banco de horas).

## 🚀 Início Rápido

### 1. Instalar Dependências

```bash
# Backend
cd backend
npm install jsonwebtoken bcryptjs
npm install -D @types/jsonwebtoken @types/bcryptjs

# Frontend
cd ../frontend
npm install jose
```

### 2. Configurar Banco de Dados

```bash
cd backend
npx prisma generate
npx prisma db push
```

### 3. Iniciar Serviços

```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend
cd frontend
npm run dev
```

### 4. Acessar o Sistema

1. Abra `http://localhost:3000`
2. Você será redirecionado para a tela de login
3. Clique em **"Cadastre-se"** para criar sua conta
4. Após o registro, faça login e aproveite!

---

## Stack Tecnológico

- **Frontend**: Next.js 14 + TypeScript + Tailwind CSS
- **Backend**: Node.js + Express + TypeScript + Socket.io
- **Banco de Dados**: PostgreSQL 15 + Prisma ORM
- **Feriados**: Brasil API (gratuita, sem chave)
- **Real-time**: Socket.io

## Pré-requisitos

- Node.js 18+
- npm ou yarn

## 🔐 Autenticação

O sistema usa autenticação JWT para garantir que cada usuário tenha acesso apenas aos seus próprios dados:

### Funcionalidades de Segurança
- ✅ Registro de novos usuários
- ✅ Login com email e senha
- ✅ Senhas criptografadas com bcrypt
- ✅ Tokens JWT com expiração de 7 dias
- ✅ Middleware de autenticação em todas as rotas
- ✅ Socket.IO autenticado por token
- ✅ Dados 100% isolados por usuário

### Fluxo de Autenticação

```
1. Usuário cria conta → Recebe token JWT
2. Token salvo no localStorage
3. Token enviado em todas as requisições (Authorization: Bearer)
4. Backend valida token e filtra dados por userId
5. Socket.IO também autenticado com token
```

## 🚀 Como Iniciar

### 1. Instalar e configurar o Backend

```bash
cd backend
npm install
npm install jsonwebtoken bcryptjs
npm install -D @types/jsonwebtoken @types/bcryptjs
npx prisma generate
npx prisma db push
npm run dev
```

O backend ficará disponível em: `http://localhost:3001`

**Nota**: Na primeira vez, você precisará criar uma conta de usuário via frontend (cadastro).

### 2. Instalar e iniciar o Frontend

```bash
cd frontend
npm install
npm install jose
npm run dev
```

O frontend ficará disponível em: `http://localhost:3000`

**Nota**: O projeto usa SQLite por padrão (sem necessidade de Docker). Para usar PostgreSQL, ajuste o schema.prisma e .env.

**Acesso**: Na primeira vez, você será redirecionado para `/login`. Clique em "Cadastre-se" para criar sua conta.

## Funcionalidades

### Dashboard (3 Cards)
- **Próximo Feriado**: Contagem regressiva em dias para o próximo feriado nacional
- **Dias de Abonada**: Marcador visual (0/6) com bolinhas de progresso. Atualiza automaticamente ao registrar um dia como "Abonada"
- **Banco de Horas**: Saldo de folgas (X/3). Ícone de lápis (amarelo) para edição manual. Botões +/- para incremento rápido

### Calendário
- Visualização mensal e semanal
- **Tooltips** ao passar o cursor sobre eventos (feriados e jornadas)
- **Filtros** por tipo: Feriados Nacionais, Estaduais, Municipais, Personalizados, Jornadas
- Feriados nacionais carregados automaticamente via Brasil API
- Adição de feriados manuais/personalizados

### Registro de Jornada
- Clique em qualquer dia para abrir o modal
- Horários pré-preenchidos: `08:00 / 11:00 / 13:00 / 18:15`
- Tipos: Normal, Abonada, Falta, Folga, Feriado, Meio Período, Sobreaviso
- Cálculo automático do total de horas
- Botões: Salvar (verde), Editar (amarelo), Excluir (vermelho)

### Real-time
- Todas as abas sincronizam automaticamente via Socket.io
- Alterações refletem imediatamente no frontend

## Estrutura do Projeto

```
Gestão_de_Pontos/
├── docker-compose.yml
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── seed.ts
│   └── src/
│       ├── index.ts
│       ├── lib/prisma.ts
│       ├── routes/
│       │   ├── workdays.ts
│       │   ├── holidays.ts
│       │   └── dashboard.ts
│       └── socket/index.ts
└── frontend/
    └── src/
        ├── app/
        │   ├── layout.tsx
        │   ├── page.tsx
        │   └── globals.css
        ├── components/
        │   ├── Dashboard/
        │   │   ├── NextHolidayCard.tsx
        │   │   ├── AbonatedDaysCard.tsx
        │   │   └── BankHoursCard.tsx
        │   ├── Calendar/
        │   │   ├── CalendarGrid.tsx
        │   │   └── CalendarFilters.tsx
        │   └── Modals/
        │       ├── WorkdayModal.tsx
        │       └── HolidayModal.tsx
        ├── hooks/useSocket.ts
        ├── lib/api.ts
        └── types/index.ts
```

## Variáveis de Ambiente

### Backend (`backend/.env`)
```
DATABASE_URL="file:./dev.db"
PORT=3001
FRONTEND_URL="http://localhost:3000"
JWT_SECRET="your-super-secret-jwt-key-change-in-production"
```

### Frontend (`frontend/.env.local`)
```
NEXT_PUBLIC_API_URL=http://localhost:3001
NEXT_PUBLIC_SOCKET_URL=http://localhost:3001
```

## 🌐 Deploy para Produção

Para instruções completas de deploy, consulte o [GUIA_DEPLOY.md](GUIA_DEPLOY.md).

### Opções Recomendadas

**Opção 1: Railway (Backend) + Vercel (Frontend)**
- Railway: Deploy automático do backend com PostgreSQL
- Vercel: Deploy do Next.js com zero configuração
- ✅ Melhor custo-benefício (plano grátis disponível)

**Opção 2: Render (Backend) + Vercel (Frontend)**
- Render: Alternativa ao Railway com bom plano grátis
- Vercel: Mesma configuração

**Passos Rápidos:**
1. Push código para GitHub
2. Deploy backend no Railway/Render
3. Configure variáveis de ambiente (JWT_SECRET, DATABASE_URL)
4. Deploy frontend na Vercel apontando para o backend
5. Acesse e crie sua conta!

---
