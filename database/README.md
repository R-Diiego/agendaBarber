# 📊 Database - Estrutura e Migrations

Esta pasta contém todos os scripts SQL relacionados ao banco de dados do projeto AgendaBarber.

---

## 📁 Estrutura

```
database/
├── migrations/     Scripts de migração (mudanças na estrutura do banco)
├── whatsapp/      Scripts específicos para automação WhatsApp (futuro)
└── README.md      Este arquivo
```

---

## 🔄 Migrations

**O que são?**
- Scripts SQL que modificam a estrutura do banco de dados
- Cada migration tem um número sequencial (001, 002, 003...)
- Devem ser executadas **na ordem**

**Como usar?**
1. Execute as migrations na ordem numérica
2. Marque quais já foram aplicadas em cada ambiente
3. Nunca modifique uma migration já aplicada em produção

**Ordem de execução:**
```sql
-- 1º Execute:
database/migrations/001_add-missing-column.sql

-- 2º Execute:
database/migrations/002_fix-database-relationship.sql

-- 3º Execute:
database/migrations/003_setup-bloqueio-fixos.sql
```

---

## 📱 WhatsApp

**Status:** Em desenvolvimento

Esta pasta conterá scripts SQL específicos para a automação via WhatsApp:
- Webhooks
- Templates de mensagens
- Filas de envio
- Logs de mensagens

---

## ⚠️ IMPORTANTE

### Ambientes

**Desenvolvimento (Local):**
- Pode executar e testar livremente
- Use banco de dados de teste

**Produção (Supabase):**
- Execute migrations com cuidado
- Faça backup antes
- Teste em desenvolvimento primeiro
- Execute uma por vez
- Verifique se funcionou antes da próxima

### Backup

Sempre faça backup antes de executar migrations em produção:
```sql
-- No Supabase, use o painel de backup
-- Ou exporte manualmente:
pg_dump -U usuario -d banco > backup_$(date +%Y%m%d).sql
```

---

## 📝 Log de Execução

Mantenha um registro de quais migrations foram aplicadas:

| Migration | Desenvolvimento | Produção | Data Produção | Executado Por |
|-----------|----------------|----------|---------------|---------------|
| 001 | ✅ | ✅ | 15/01/2026 | Você |
| 002 | ✅ | ✅ | 16/01/2026 | Você |
| 003 | ✅ | ✅ | 18/01/2026 | Você |

---

## 🚀 Próximas Migrations

Quando criar uma nova migration:

1. **Nomeie corretamente:**
   ```
   004_nome-descritivo-da-mudanca.sql
   ```

2. **Adicione comentários:**
   ```sql
   -- Migration: 004
   -- Data: 21/01/2026
   -- Descrição: Adiciona tabela de mensagens WhatsApp
   -- Autor: Seu Nome
   
   CREATE TABLE whatsapp_messages (
       ...
   );
   ```

3. **Teste antes:**
   - Execute em desenvolvimento
   - Verifique se funciona
   - Só então aplique em produção

4. **Atualize este README:**
   - Adicione na tabela de log
   - Documente o propósito

---

## 📚 Referências

- [Supabase Migrations](https://supabase.com/docs/guides/database/migrations)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [SQL Best Practices](https://www.sqlstyle.guide/)

---

**Última atualização:** 21/01/2026
**Mantido por:** Equipe AgendaBarber
