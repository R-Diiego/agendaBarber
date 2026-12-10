-- ============================================
-- POLÍTICAS PUBLICAS PARA AGENDAMENTOS
-- ============================================
-- Garante que o cliente possa criar agendamentos e o admin possa visualizar/atualizar
-- sem depender de login manual em um ambiente simples de agendamento público.

ALTER TABLE public.agendamentos ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "agendamentos_select_public" ON public.agendamentos;
CREATE POLICY "agendamentos_select_public"
    ON public.agendamentos
    FOR SELECT
    USING (true);

DROP POLICY IF EXISTS "agendamentos_insert_public" ON public.agendamentos;
CREATE POLICY "agendamentos_insert_public"
    ON public.agendamentos
    FOR INSERT
    WITH CHECK (true);

DROP POLICY IF EXISTS "agendamentos_update_admin" ON public.agendamentos;
CREATE POLICY "agendamentos_update_admin"
    ON public.agendamentos
    FOR UPDATE
    USING (true)
    WITH CHECK (true);

DROP POLICY IF EXISTS "agendamentos_delete_admin" ON public.agendamentos;
CREATE POLICY "agendamentos_delete_admin"
    ON public.agendamentos
    FOR DELETE
    USING (true);

NOTIFY pgrst, 'reload schema';
