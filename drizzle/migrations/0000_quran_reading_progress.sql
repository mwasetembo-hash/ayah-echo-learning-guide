CREATE TABLE public.reading_verses (user_id uuid NOT NULL, surah_number integer NOT NULL CHECK (surah_number BETWEEN 1 AND 114), verse_number integer NOT NULL CHECK (verse_number BETWEEN 1 AND 286), read_day date NOT NULL, PRIMARY KEY (user_id, surah_number, verse_number));
CREATE TABLE public.reading_goals (user_id uuid PRIMARY KEY, daily_goal integer NOT NULL DEFAULT 20 CHECK (daily_goal BETWEEN 1 AND 100));
GRANT SELECT, INSERT, UPDATE, DELETE ON public.reading_verses, public.reading_goals TO authenticated;
GRANT ALL ON public.reading_verses, public.reading_goals TO service_role;
ALTER TABLE public.reading_verses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reading_goals ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Readers own their verse progress" ON public.reading_verses FOR ALL TO authenticated USING ((select auth.uid()) = user_id) WITH CHECK ((select auth.uid()) = user_id);
CREATE POLICY "Readers own their daily goals" ON public.reading_goals FOR ALL TO authenticated USING ((select auth.uid()) = user_id) WITH CHECK ((select auth.uid()) = user_id);