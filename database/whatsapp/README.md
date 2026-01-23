# 📱 WhatsApp Automation - Scripts SQL

Esta pasta está **reservada para uso futuro** e conterá todos os scripts SQL relacionados à automação via WhatsApp.

---

## 🚧 Status: EM DESENVOLVIMENTO

**Previsão:** Próxima fase do projeto  
**Objetivo:** Automatizar notificações e confirmações de agendamento via WhatsApp

---

## 📋 Funcionalidades Planejadas

### 1. Sistema de Webhooks
**Arquivo:** `setup-webhooks.sql` (a criar)

**O que fará:**
- Tabela para armazenar webhooks recebidos
- Logs de requisições
- Status de processamento

**Estrutura prevista:**
```sql
CREATE TABLE whatsapp_webhooks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    payload JSONB NOT NULL,
    status TEXT DEFAULT 'pending',
    processed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);
```

---

### 2. Templates de Mensagens
**Arquivo:** `message-templates.sql` (a criar)

**O que fará:**
- Armazenar templates de mensagens
- Variáveis dinâmicas (nome, horário, serviço)
- Versionamento de templates

**Estrutura prevista:**
```sql
CREATE TABLE whatsapp_templates (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL UNIQUE,
    template TEXT NOT NULL,
    variables TEXT[], -- Ex: ['nome', 'horario', 'servico']
    active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW()
);
```

**Exemplos de templates:**
- Confirmação de agendamento
- Lembrete 24h antes
- Lembrete 1h antes
- Cancelamento
- Reagendamento

---

### 3. Fila de Mensagens
**Arquivo:** `message-queue.sql` (a criar)

**O que fará:**
- Fila de mensagens a enviar
- Controle de tentativas
- Status de envio

**Estrutura prevista:**
```sql
CREATE TABLE whatsapp_queue (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    agendamento_id UUID REFERENCES agendamentos(id),
    phone TEXT NOT NULL,
    message TEXT NOT NULL,
    status TEXT DEFAULT 'pending', -- pending, sent, failed
    attempts INT DEFAULT 0,
    sent_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);
```

---

### 4. Logs de Mensagens
**Arquivo:** `message-logs.sql` (a criar)

**O que fará:**
- Histórico completo de mensagens
- Respostas recebidas
- Métricas de entrega

**Estrutura prevista:**
```sql
CREATE TABLE whatsapp_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    agendamento_id UUID REFERENCES agendamentos(id),
    direction TEXT, -- 'outbound' ou 'inbound'
    phone TEXT NOT NULL,
    message TEXT,
    status TEXT,
    metadata JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW()
);
```

---

## 🔗 Integração com Sistema Atual

### Triggers Automáticos (Planejados)

**1. Ao criar agendamento:**
```sql
CREATE TRIGGER send_confirmation_whatsapp
AFTER INSERT ON agendamentos
FOR EACH ROW
EXECUTE FUNCTION queue_whatsapp_confirmation();
```

**2. Lembrete 24h antes:**
```sql
-- Função agendada (cron job)
-- Busca agendamentos de amanhã e envia lembrete
```

**3. Lembrete 1h antes:**
```sql
-- Função agendada (cron job)
-- Busca agendamentos da próxima hora e envia lembrete
```

---

## 🛠️ Ferramentas Necessárias

### WhatsApp Business API
- Conta Business verificada
- API Key
- Webhook configurado

### N8N (Automação)
- Workflow para processar webhooks
- Workflow para enviar mensagens
- Workflow para processar respostas

### Supabase Functions
- Edge Function para processar webhooks
- Edge Function para enviar mensagens
- Scheduled Functions para lembretes

---

## 📝 Roadmap

### Fase 1: Estrutura Básica
- [ ] Criar tabelas de webhooks
- [ ] Criar tabelas de templates
- [ ] Criar tabela de fila
- [ ] Criar tabela de logs

### Fase 2: Templates
- [ ] Template de confirmação
- [ ] Template de lembrete 24h
- [ ] Template de lembrete 1h
- [ ] Template de cancelamento

### Fase 3: Automação
- [ ] Configurar webhooks
- [ ] Criar Edge Functions
- [ ] Integrar com N8N
- [ ] Testar envio de mensagens

### Fase 4: Melhorias
- [ ] Respostas automáticas
- [ ] Confirmação via WhatsApp
- [ ] Reagendamento via WhatsApp
- [ ] Métricas e relatórios

---

## 🔐 Segurança

### Dados Sensíveis
- Números de telefone criptografados
- Mensagens com dados pessoais protegidas
- Logs com retenção limitada (LGPD)

### Políticas RLS
```sql
-- Apenas admin pode ver logs
ALTER TABLE whatsapp_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admin only" ON whatsapp_logs
FOR ALL USING (auth.role() = 'admin');
```

---

## 📚 Referências

- [WhatsApp Business API](https://developers.facebook.com/docs/whatsapp)
- [N8N Documentation](https://docs.n8n.io/)
- [Supabase Edge Functions](https://supabase.com/docs/guides/functions)
- [LGPD - Proteção de Dados](https://www.gov.br/cidadania/pt-br/acesso-a-informacao/lgpd)

---

## ⚠️ IMPORTANTE

**NÃO REMOVER ESTA PASTA**

Mesmo estando vazia, ela está reservada para a próxima fase do projeto.
Os scripts SQL aqui criados serão fundamentais para a automação via WhatsApp.

---

**Status:** 🚧 Aguardando implementação  
**Prioridade:** Alta (próxima fase)  
**Responsável:** A definir  
**Última atualização:** 21/01/2026
