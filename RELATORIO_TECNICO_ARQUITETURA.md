# 📊 Relatório Técnico de Arquitetura - AgendaBarber

**Data de Geração:** 23 de Janeiro de 2026  
**Objetivo:** Analisar a arquitetura de arquivos, stack tecnológica e latência da camada de dados.

---

## 1. 🏗️ Estrutura do Projeto (Arquitetura)

### 1.1 Árvore de Diretórios

```
d:\Agendabarber - Copia\
│
├── .env
├── .gitignore
├── admin.html
├── index.html
├── login.html
├── package.json
├── postcss.config.js
├── README.md
├── tailwind.config.js
├── tsconfig.json
├── vite.config.ts
│
├── database/
│   ├── README.md
│   ├── migrations/
│   │   ├── 001_add-missing-column.sql
│   │   ├── 002_fix-database-relationship.sql
│   │   ├── 003_setup-bloqueio-fixos.sql
│   │   ├── 004_materializar_clientes_fixos.sql
│   │   ├── 005_performance_and_logs.sql
│   │   ├── 006_persist_holidays.sql
│   │   ├── 007_persist_config_horarios.sql
│   │   └── README.md
│   └── whatsapp/
│       └── README.md
│
├── public/
│   └── icone.png
│
└── src/
    ├── client.ts
    ├── login.ts
    ├── main.ts
    ├── componentes/
    │   └── appointmentCard.ts
    ├── modules/
    │   └── navigation.ts
    ├── services/
    │   ├── servicosCache.ts
    │   └── supabase.ts
    ├── styles/
    │   └── main.css
    ├── types/
    │   └── database.ts
    └── utils/
        └── timeUtils.ts
```

### 1.2 Proporção de Arquivos por Extensão

| Extensão | Quantidade | Percentual |
|----------|------------|------------|
| `.ts`    | 8          | 25.0%      |
| `.sql`   | 7          | 21.9%      |
| `.html`  | 3          | 9.4%       |
| `.md`    | 4          | 12.5%      |
| `.json`  | 3          | 9.4%       |
| `.js`    | 2          | 6.3%       |
| `.css`   | 1          | 3.1%       |
| `.png`   | 1          | 3.1%       |
| Outros   | 3          | 9.4%       |
| **Total**| **32**     | **100%**   |

### 1.3 Dependências do `package.json`

#### Dependências de Produção
| Pacote | Versão | Tipo |
|--------|--------|------|
| `@supabase/supabase-js` | ^2.91.0 | Driver de Banco (BaaS) |

#### Dependências de Desenvolvimento
| Pacote | Versão | Tipo |
|--------|--------|------|
| `autoprefixer` | ^10.4.16 | PostCSS Plugin |
| `postcss` | ^8.4.32 | Processador CSS |
| `tailwindcss` | ^3.4.0 | Framework CSS |
| `typescript` | ^5.2.2 | Linguagem |
| `vite` | ^5.0.0 | Build Tool/Bundler |

**Stack Identificada:** Vite + TypeScript + TailwindCSS + Supabase (Frontend SPA)

---

## 2. 🔌 Análise de Conexão (Supabase)

### 2.1 Instanciação do Cliente Supabase

**Arquivo:** `src/services/supabase.ts`

```typescript
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error("Falha ao carregar chaves do Supabase. Verifique seu arquivo .env");
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
```

### 2.2 Variáveis de Ambiente

**✅ SIM** - O projeto utiliza variáveis de ambiente para URL e KEY.

| Variável | Uso |
|----------|-----|
| `VITE_SUPABASE_URL` | URL do projeto Supabase |
| `VITE_SUPABASE_ANON_KEY` | Chave anônima pública |

**Padrão de Acesso:** `import.meta.env.*` (padrão Vite para variáveis prefixadas com `VITE_`)

---

## 3. 🔄 Mapeamento de Fluxo e Lógica

### 3.1 Funções de Fetch de Dados Inicial

| Arquivo | Função | Descrição | Tabelas Consultadas |
|---------|--------|-----------|---------------------|
| `src/main.ts` | `loadAppointments()` | Carrega agendamentos do dia | `agendamentos`, `servicos` |
| `src/main.ts` | `loadServices()` | Carrega lista de serviços | `servicos` |
| `src/main.ts` | `initRealtimeSubscription()` | Inicia listener realtime | `agendamentos` |
| `src/main.ts` | `fetchAvailableTimes()` | Busca horários disponíveis | `servicos`, `agendamentos`, `clientes` |
| `src/client.ts` | `fetchAvailableTimes()` | Mesma lógica para cliente | `servicos`, `agendamentos`, `clientes` |
| `src/services/servicosCache.ts` | `fetchServicos()` | Cache de serviços (TTL 5min) | `servicos` |

### 3.2 Middleware / Edge Runtime

**❌ NÃO DETECTADO**

O projeto **não utiliza**:
- Edge Functions (Vercel/Netlify)
- Middleware de roteamento
- API Routes
- Server-side rendering

**Arquitetura:** SPA puro com conexão direta Cliente → Supabase

### 3.3 ⚠️ Chamadas `await` Sequenciais (Oportunidades de Otimização)

#### 🔴 PROBLEMA 1: `fetchAvailableTimes()` em `main.ts`

```typescript
// ❌ SEQUENCIAL - Poderia usar Promise.all()
const { data: servico } = await supabase
    .from('servicos')
    .select('duracao_minutos')
    .eq('id', servicoId)
    .single();

const { data: agendamentosExistentes } = await supabase
    .from('agendamentos')
    .select('data_hora_inicio, data_hora_fim')
    .gte('data_hora_inicio', inicioDia.toISOString())
    .lt('data_hora_inicio', fimDia.toISOString());

const { data: clientesFixos } = await supabase
    .from('clientes')
    .select('id, nome, horario_fixo, dia_semana')
    .eq('dia_semana', diaSemanaAtual);
```

**Latência estimada:** 3× RTT (Round Trip Time) em vez de 1× RTT

#### 🔴 PROBLEMA 2: `loadAppointments()` em `main.ts`

```typescript
// ❌ SEQUENCIAL - Consulta + Atualização de estado
const { data: dbConfig } = await supabase
    .from('configuracoes_sistema')
    .select('configuracoes')
    .eq('id', 'global')
    .single();

const { data: bloqueios } = await supabase
    .from('bloqueios_data')
    .select('data_bloqueio')
    .gte('data_bloqueio', today);
```

**Latência estimada:** 2× RTT

#### 🔴 PROBLEMA 3: `regenerateFixedClients()` em `main.ts`

```typescript
// ❌ SEQUENCIAL - 4 queries consecutivas
await supabase.from('agendamentos').delete()...;
const { data: servico } = await supabase.from('servicos').select(...)...;
const { data: agendamentosAvulsos } = await supabase.from('agendamentos').select(...)...;
// Depois: batch insert
```

**Latência estimada:** 4× RTT

#### 📊 Resumo de Otimização

| Função | Queries Sequenciais | Paralelizáveis | Economia Potencial |
|--------|---------------------|----------------|-------------------|
| `fetchAvailableTimes()` | 3 | ✅ Sim | ~66% latência |
| `loadAppointments()` | 2 | ✅ Sim | ~50% latência |
| `regenerateFixedClients()` | 4 | ⚠️ Parcial | ~25-50% latência |

**Instâncias de `Promise.all()` encontradas:** **0 (ZERO)**

---

## 4. 🗃️ Camada de Dados (SQL)

### 4.1 Esquema das Tabelas (CREATE TABLE)

#### Tabela: `logs_sistema`
```sql
CREATE TABLE IF NOT EXISTS logs_sistema (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ DEFAULT now(),
    nivel TEXT DEFAULT 'INFO',
    acao TEXT NOT NULL,
    mensagem TEXT,
    metadados JSONB
);
```

#### Tabela: `bloqueios_data`
```sql
CREATE TABLE IF NOT EXISTS bloqueios_data (
    data_bloqueio DATE PRIMARY KEY,
    motivo TEXT,
    created_at TIMESTAMPTZ DEFAULT now()
);
```

#### Tabela: `configuracoes_sistema`
```sql
CREATE TABLE IF NOT EXISTS configuracoes_sistema (
    id TEXT PRIMARY KEY DEFAULT 'global',
    configuracoes JSONB NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT now()
);
```

#### Tabela: `agendamentos` (Alterações)
```sql
-- Coluna adicionada em 001
ALTER TABLE agendamentos 
ADD COLUMN IF NOT EXISTS criado_via_whatsapp BOOLEAN DEFAULT false;

-- Coluna adicionada em 004
ALTER TABLE agendamentos 
ADD COLUMN IF NOT EXISTS cliente_fixo_id UUID 
REFERENCES clientes(id) ON DELETE CASCADE;
```

### 4.2 Chaves Estrangeiras (Foreign Keys)

| Constraint | Tabela Origem | Coluna | Tabela Destino | Ação |
|------------|---------------|--------|----------------|------|
| `fk_servicos` | `agendamentos` | `servico_id` | `servicos(id)` | `ON DELETE CASCADE` |
| (inline) | `agendamentos` | `cliente_fixo_id` | `clientes(id)` | `ON DELETE CASCADE` |

**SQL de Relacionamento:**
```sql
-- Migration 002
ALTER TABLE agendamentos 
ADD CONSTRAINT fk_servicos 
FOREIGN KEY (servico_id) REFERENCES servicos(id) ON DELETE CASCADE;
```

### 4.3 Índices (Indexes)

| Nome do Índice | Tabela | Coluna(s) | Arquivo |
|----------------|--------|-----------|---------|
| `idx_agendamentos_cliente_fixo` | `agendamentos` | `cliente_fixo_id` | 004_materializar... |
| `idx_agendamentos_data_inicio` | `agendamentos` | `data_hora_inicio` | 005_performance... |

**SQL dos Índices:**
```sql
-- Migration 004
CREATE INDEX IF NOT EXISTS idx_agendamentos_cliente_fixo 
ON agendamentos(cliente_fixo_id);

-- Migration 005
CREATE INDEX IF NOT EXISTS idx_agendamentos_data_inicio 
ON agendamentos(data_hora_inicio);
```

### 4.4 Funções e Triggers

#### Função: `verifica_conflito_cliente_fixo()`
```sql
CREATE OR REPLACE FUNCTION verifica_conflito_cliente_fixo(
    p_data_hora_inicio TIMESTAMPTZ,
    p_data_hora_fim TIMESTAMPTZ,
    p_origem TEXT DEFAULT 'admin'
) RETURNS BOOLEAN
LANGUAGE plpgsql AS $$
DECLARE
    v_conflito BOOLEAN;
BEGIN
    SELECT EXISTS (
        SELECT 1 FROM agendamentos a
        INNER JOIN clientes c ON a.cliente_fixo_id = c.id
        WHERE c.horario_fixo IS NOT NULL
        AND (p_data_hora_inicio, p_data_hora_fim) 
            OVERLAPS (a.data_hora_inicio, a.data_hora_fim)
    ) INTO v_conflito;
    RETURN v_conflito;
END;
$$;
```

#### Trigger: `trigger_bloquear_fixo`
```sql
CREATE TRIGGER trigger_bloquear_fixo
BEFORE INSERT ON agendamentos
FOR EACH ROW
EXECUTE FUNCTION trigger_validar_cliente_fixo();
```

---

## 5. 🌐 Diagnóstico de Infraestrutura

### 5.1 Provedor de Deploy

| Arquivo de Config | Status |
|-------------------|--------|
| `vercel.json` | ❌ Não encontrado |
| `netlify.toml` | ❌ Não encontrado |
| `fly.toml` | ❌ Não encontrado |
| `railway.json` | ❌ Não encontrado |
| `Dockerfile` | ❌ Não encontrado |
| `docker-compose.yml` | ❌ Não encontrado |

**⚠️ Conclusão:** Não foi possível identificar o provedor de deploy. O projeto aparenta ser servido como **arquivos estáticos** ou o deploy é feito manualmente.

### 5.2 Configuração de Build (vite.config.ts)

```typescript
export default defineConfig({
    build: {
        minify: 'esbuild',
        target: 'esnext',
        cssMinify: true,
        sourcemap: false,
        rollupOptions: {
            input: {
                main: resolve(__dirname, 'index.html'),
                admin: resolve(__dirname, 'admin.html'),
                login: resolve(__dirname, 'login.html'),
            },
            output: {
                manualChunks: {
                    supabase: ['@supabase/supabase-js']
                }
            }
        },
    },
    esbuild: {
        target: 'esnext',
        drop: ['console', 'debugger']
    }
});
```

### 5.3 Regiões (Servidor vs Banco)

| Componente | Região | Fonte da Informação |
|------------|--------|---------------------|
| **Hospedagem Frontend** | ❓ Não identificada | Sem config de deploy |
| **Banco Supabase** | ❓ Não identificada | Definida no painel Supabase |

**⚠️ Recomendação:** Para identificar a região do Supabase, verificar o painel do projeto em `https://supabase.com/dashboard`. A URL do projeto (`VITE_SUPABASE_URL`) contém o identificador do projeto, mas não a região explicitamente.

**Potencial Problema de Latência:** Se o frontend estiver hospedado em região diferente do banco Supabase (ex: Frontend em `us-east-1` e Supabase em `sa-east-1`), haverá latência adicional de ~100-200ms por request.

---

## 📋 Resumo Executivo

### Stack Tecnológica
- **Frontend:** Vite + TypeScript + TailwindCSS
- **Backend:** Supabase (BaaS - PostgreSQL + Auth + Realtime)
- **Arquitetura:** SPA (Single Page Application)

### Pontos de Atenção de Latência

| Prioridade | Issue | Impacto | Arquivo |
|------------|-------|---------|---------|
| 🔴 Alta | Queries sequenciais sem `Promise.all()` | +200-400ms por operação | `main.ts`, `client.ts` |
| 🟡 Média | Sem identificação de região de deploy | Potencial latência cross-region | - |
| 🟢 Baixa | Cache implementado para serviços | ✅ Positivo - TTL 5min | `servicosCache.ts` |

### Recomendações de Otimização

1. **Refatorar queries paralelas:**
```typescript
// ANTES (sequencial)
const servico = await supabase.from('servicos')...;
const agendamentos = await supabase.from('agendamentos')...;

// DEPOIS (paralelo)
const [servico, agendamentos] = await Promise.all([
    supabase.from('servicos')...,
    supabase.from('agendamentos')...
]);
```

2. **Identificar e alinhar regiões** do frontend e banco Supabase

3. **Considerar Edge Functions** para lógica de validação que atualmente está em triggers SQL

---

*Documento gerado automaticamente para análise de arquitetura.*
