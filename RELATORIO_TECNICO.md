# Relatório Técnico de Análise - AgendaBarber

**Data:** 23/01/2026
**Responsável:** Agente IA Antigravity

---

## 1. Estrutura do Projeto (Arquitetura)

### Árvore de Diretórios (Resumo)
```
.
├── database/
│   └── migrations/ (8 arquivos .sql)
├── public/
├── src/
│   ├── componentes/
│   │   └── appointmentCard.ts
│   ├── modules/
│   │   └── navigation.ts
│   ├── services/
│   │   ├── servicosCache.ts
│   │   └── supabase.ts
│   ├── styles/
│   ├── types/
│   ├── utils/
│   │   └── timeUtils.ts
│   ├── client.ts
│   ├── login.ts
│   └── main.ts
├── admin.html (Interface Admin)
├── index.html (Client App)
├── login.html
├── package.json
└── vite.config.ts
```

### Proporção de Arquivos (Estimada)
- **TypeScript (.ts):** ~50% (Foco na lógica de negócios e manipulação de DOM)
- **SQL (.sql):** ~30% (Migrações e definições de banco)
- **HTML (.html):** ~10% (Páginas de entrada: admin, login, index)
- **Configuração (.json/.js):** ~10%

---

## 2. Análise de Conexão (Supabase)

### Instanciação do Cliente
Singleton em `src/services/supabase.ts` usando `createClient`.
- Protegido por `import.meta.env` (Vite) para URL/KEY.
- Usado globalmente em `main.ts` (Admin) e `client.ts` (App de Agendamento).

---

## 3. Mapeamento de Fluxo e Lógica

### Fluxos Principais de Dados

#### A. Painel Administrativo (`src/main.ts`)
- **Carregamento:** Trigger no event `DOMContentLoaded`.
- **Query:** Busca agendamentos LIMITADO a 30 dias para frente (`gte` hoje, `lte` +30 dias).
- **Recurso Realtime:** Listener ativo no canal `agendamentos_admin` para atualizar a tela ao receber novos INSERT/UPDATE.

#### B. App do Cliente (`src/client.ts`)
- **UX de Passos:** Implementa fluxo tipo wizard (Serviço -> Data/Hora -> Confirmação).
- **Logica de Bloqueio (Race Condition):**
  Implementa uma **Verificação de Última Hora** antes de inserir (Linhas 196-202 de `client.ts`). Ele faz um SELECT buscando conflitos no intervalo exato antes de dar o INSERT. Isso previne "overbooking" se dois clientes clicarem ao mesmo tempo.

### Gargalos Detectados (Waterfalls)

O padrão de requisições sequenciais (await dentro de await) aparece tanto no Admin quanto no Cliente ao calcular horários livres.

**Trecho Crítico (`client.ts` linhas 105-120):**
```typescript
// 1. Busca agendamentos (espera rede)
await supabase.from('agendamentos')...
// 2. Busca clientes fixos (espera rede)
await supabase.from('clientes')...
// 3. Gera lista de horários (cálculo local)
await horariosFuncionamento.gerarHorariosDisponiveis...
```
Isso soma a latência de 2 requisições de banco + processamento.
**Recomendação:** Usar `Promise.all([req1, req2])` reduziria o tempo de espera pela metade.

---

## 4. Camada de Dados (SQL)

### Esquema Principal
Baseado em `src/types/database.ts` e Migrations:

1. **`agendamentos`**
   - PK: `id` (UUID)
   - FK: `servico_id` -> `servicos(id)` (Cascade)
   - FK: `cliente_fixo_id` -> `clientes(id)` (Opcional)
   - Boolean: `criado_via_whatsapp`
   - **Índice de Performance:** `idx_agendamentos_data_inicio` (Crucial para a performance do filtro de datas).

2. **`clientes` (Fixos)**
   - Usado para bloquear horários recorrentes (`dia_semana_reservado`).

3. **`servicos`**
   - `duracao_minutos`: Usado intensivamente no front-end para calcular janelas de tempo.

### Tipagem
O projeto usa Strict Typing com interfaces (`Appointment`, `Service`) garantindo segurança no consumo de dados do Supabase.

---

## 5. Diagnóstico de Infraestrutura

- **Provedor:** Não explícito (provável Vercel/Netlify pelo perfil Vite SPA).
- **Banco de Dados:** Supabase (PostgreSQL).
- **Região:** O código formata datas para `sv-SE` apenas para padronização ISO 8601 (`YYYY-MM-DD`). A região física do banco não é exposta no código.

---

**Status Final:** Arquitetura sólida para SPA, boa separação de responsabilidades (Admin vs Client), com oportunidade de otimização de latência (Promise.all) na verificação de disponibilidade.
