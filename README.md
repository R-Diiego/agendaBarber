# 📖 Guia Técnico e Documentação - AgendaBarber

Este documento consolida todas as informações técnicas, regras de negócio e procedimentos do sistema AgendaBarber.

---

## 🏗️ 1. Arquitetura e Tecnologias

- **Frontend**: HTML5, TailwindCSS (via CDN), TypeScript (Vite).
- **Backend/Database**: Supabase (PostgreSQL + Auth).
- **Integração**: n8n (WhatsApp - *Reservado para fase futura*).
- **Hospedagem Recomendada**: Vercel / Netlify.

---

## 📅 2. Sistema de Agendamentos

O núcleo do sistema permite a criação, edição e exclusão de horários.

### Regras de Validação (Conflitos)
O sistema impede agendamentos sobrepostos considerando:
1. **Outros Agendamentos**: Verifica a interseção entre `data_hora_inicio` e `data_hora_fim` (baseado na duração do serviço).
2. **Clientes Fixos**: Verifica se o dia da semana e horário estão reservados.
3. **Horários de Funcionamento**: Respeita abertura, fechamento e intervalo de almoço.

### Edição Inteligente
Ao editar um agendamento:
- O sistema **exclui o próprio agendamento** da verificação de conflitos.
- Permite alterar nome, serviço, data e hora com revalidação total.
- Atualiza o banco de dados via `UPDATE`, mantendo a integridade do ID.

---

## 🔒 3. Clientes Fixos (Bloqueio Automático)

Clientes fixos reservam horários recorrentes em todas as semanas.

| Origem | Comportamento | Justificativa |
|--------|---------------|---------------|
| **Admin (Painel)** | ⚠️ **Aviso Visual** | O barbeiro pode decidir agendar por cima se o cliente fixar avisar que faltará. |
| **WhatsApp (API)** | ❌ **Bloqueio Total** | Impede que clientes externos ocupem horários de clientes fidelizados. |

### Implementação Técnica
- **Trigger SQL**: `trigger_validar_cliente_fixo` no Supabase valida inserções baseadas na coluna `criado_via_whatsapp`.
- **Helper TS**: Lógica centralizada nas pastas `modules/` e `utils/`.

---

## ✂️ 4. Gestão de Serviços

- Cada serviço possui: `nome`, `duracao_minutos`, `descricao` e status `ativo`.
- Alterar a duração de um serviço **afeta apenas novos agendamentos**. Agendamentos antigos preservam o tempo original de quando foram criados.

---

## ⚙️ 5. Configurações e Manutenção

### Horários de Funcionamento
- Armazenados no `localStorage` do navegador do Admin.
- Controlam a geração de slots disponíveis no modal de novo horário.

### Limpeza de Histórico
- O botão **"Limpar Histórico Passado"** no menu Ajustes remove todos os agendamentos anteriores à data atual (`hoje 00:00:00`). Isso otimiza a performance e reduz o uso do banco de dados.

---

## 💾 6. Banco de Dados

### Tabelas Principais
- `agendamentos`: ID, cliente_nome, servico_id, data_hora_inicio, data_hora_fim, status, criado_via_whatsapp.
- `servicos`: ID, nome, duracao_minutos, descricao, ativo.
- `clientes`: ID, nome, eh_fixo, dia_semana_reservado, horario_fixo_reservado, servico_id.

### Migrações (Pasta `/database/migrations`)
1. `001_add-missing-column.sql`: Adiciona colunas básicas de controle.
2. `002_fix-database-relationship.sql`: Configura as Foreign Keys e CASCADE.
3. `003_setup-bloqueio-fixos.sql`: Implementa triggers e lógica de proteção de horários.

---

## 📞 7. WhatsApp Automation (Fase Futura)

O sistema está preparado para integração via n8n:
1. **Verificação**: `GET` em `agendamentos` filtrando por data.
2. **Criação**: `POST` com `criado_via_whatsapp: true`.
3. **Notificações**: O banco de dados pode disparar webhooks no `INSERT`.

---
**Última Atualização:** 21/01/2026
**Responsável:** Antigravity AI
