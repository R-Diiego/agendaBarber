# 🔄 Migrations - Histórico de Mudanças no Banco de Dados

Esta pasta contém todas as migrations (mudanças estruturais) do banco de dados.

---

## 📋 Migrations Disponíveis

### 001_add-missing-column.sql
**Data:** 15/01/2026  
**Descrição:** Adiciona coluna `servico_id` na tabela `clientes`  
**Motivo:** Necessário para vincular clientes fixos a serviços específicos  
**Status:** ✅ Aplicado em produção  

**O que faz:**
- Adiciona coluna `servico_id` (UUID)
- Cria Foreign Key para tabela `servicos`
- Permite NULL (compatibilidade com dados existentes)

---

### 002_fix-database-relationship.sql
**Data:** 16/01/2026  
**Descrição:** Corrige relacionamentos entre tabelas  
**Motivo:** Necessário para queries com JOIN funcionarem corretamente  
**Status:** ✅ Aplicado em produção  

**O que faz:**
- Ajusta Foreign Keys
- Adiciona índices para performance
- Corrige constraints

---

### 003_setup-bloqueio-fixos.sql
**Data:** 18/01/2026  
**Descrição:** Configura sistema de bloqueio de horários para clientes fixos  
**Motivo:** Evitar conflitos de agendamento com clientes fixos  
**Status:** ✅ Aplicado em produção  

**O que faz:**
- Adiciona campos para horários fixos
- Cria validações de conflito
- Configura políticas RLS (Row Level Security)

---

## 🚀 Como Executar

### No Supabase (Produção)

1. **Acesse o SQL Editor:**
   ```
   https://supabase.com/dashboard/project/SEU_PROJETO/sql
   ```

2. **Copie o conteúdo da migration:**
   ```bash
   # Abra o arquivo e copie todo o conteúdo
   ```

3. **Cole no SQL Editor e execute:**
   - Clique em "Run" ou pressione Ctrl+Enter
   - Aguarde confirmação de sucesso
   - Verifique se não há erros

4. **Marque como executada:**
   - Atualize a tabela de log no README principal
   - Documente data e responsável

### Localmente (Desenvolvimento)

Se estiver usando PostgreSQL local:

```bash
# Navegue até a pasta
cd database/migrations

# Execute na ordem
psql -U seu_usuario -d seu_banco -f 001_add-missing-column.sql
psql -U seu_usuario -d seu_banco -f 002_fix-database-relationship.sql
psql -U seu_usuario -d seu_banco -f 003_setup-bloqueio-fixos.sql
```

---

## ⚠️ REGRAS IMPORTANTES

### ✅ PODE:
- Criar novas migrations com numeração sequencial
- Adicionar comentários explicativos
- Testar em desenvolvimento antes de produção

### ❌ NÃO PODE:
- Modificar migrations já aplicadas em produção
- Pular números na sequência
- Executar fora de ordem
- Deletar migrations antigas

---

## 📝 Criando Nova Migration

### Passo a Passo:

1. **Crie o arquivo com número sequencial:**
   ```
   004_nome-descritivo.sql
   ```

2. **Adicione cabeçalho:**
   ```sql
   -- ============================================
   -- Migration: 004
   -- Data: 21/01/2026
   -- Descrição: [Descreva o que faz]
   -- Autor: [Seu nome]
   -- ============================================
   
   -- [Seu código SQL aqui]
   ```

3. **Teste em desenvolvimento:**
   - Execute localmente
   - Verifique se funciona
   - Teste rollback se necessário

4. **Documente neste README:**
   - Adicione seção com descrição
   - Explique o motivo
   - Marque status

5. **Aplique em produção:**
   - Faça backup primeiro
   - Execute com cuidado
   - Verifique resultado
   - Atualize status

---

## 🔄 Rollback (Desfazer)

Se precisar desfazer uma migration:

1. **Crie arquivo `.down.sql`:**
   ```
   004_nome-descritivo.down.sql
   ```

2. **Escreva SQL reverso:**
   ```sql
   -- Desfaz migration 004
   
   -- Se adicionou coluna:
   ALTER TABLE tabela DROP COLUMN coluna;
   
   -- Se criou tabela:
   DROP TABLE tabela;
   
   -- etc...
   ```

3. **Execute apenas se necessário:**
   - Rollback deve ser exceção, não regra
   - Prefira criar nova migration corretiva

---

## 📊 Status das Migrations

| # | Nome | Dev | Prod | Data Prod |
|---|------|-----|------|-----------|
| 001 | add-missing-column | ✅ | ✅ | 15/01/2026 |
| 002 | fix-database-relationship | ✅ | ✅ | 16/01/2026 |
| 003 | setup-bloqueio-fixos | ✅ | ✅ | 18/01/2026 |

---

## 🆘 Troubleshooting

### Erro: "column already exists"
**Solução:** Migration já foi executada, pule para a próxima

### Erro: "permission denied"
**Solução:** Verifique permissões do usuário no Supabase

### Erro: "syntax error"
**Solução:** Verifique sintaxe SQL, teste localmente primeiro

---

**Última atualização:** 21/01/2026
