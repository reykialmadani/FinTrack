-- Row Level Security (PRD §2) — lapisan pertahanan kedua.
-- Akses data aplikasi berjalan lewat Prisma (koneksi server, role postgres/pemilik tabel),
-- sehingga RLS ini melindungi jalur PostgREST/anon key Supabase: tanpa policy yang cocok,
-- anon key TIDAK bisa membaca/menulis tabel mana pun. Hanya user login (authenticated)
-- yang diberi akses — aplikasi ini single-user (PRD §2).

ALTER TABLE "wallets" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "categories" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "transactions" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "tags" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "transaction_tags" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "debts" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "goals" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "goal_wallets" ENABLE ROW LEVEL SECURITY;

CREATE POLICY "authenticated_all_wallets" ON "wallets"
  FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "authenticated_all_categories" ON "categories"
  FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "authenticated_all_transactions" ON "transactions"
  FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "authenticated_all_tags" ON "tags"
  FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "authenticated_all_transaction_tags" ON "transaction_tags"
  FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "authenticated_all_debts" ON "debts"
  FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "authenticated_all_goals" ON "goals"
  FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "authenticated_all_goal_wallets" ON "goal_wallets"
  FOR ALL TO authenticated USING (true) WITH CHECK (true);
