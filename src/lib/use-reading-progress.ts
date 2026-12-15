import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAccount } from "./account";
import {
  createDefaultProgress,
  localDayKey,
  setDailyGoal,
  toggleReadVerse,
  verseKey,
  type ReadingProgress,
} from "./reading-progress";

export function useReadingProgress() {
  const { userId, ready } = useAccount();
  const queryClient = useQueryClient();
  const [guestProgress, setGuestProgress] = useState<ReadingProgress>(createDefaultProgress);
  const queryKey = ["reading-progress", userId];
  const query = useQuery({
    queryKey, enabled: ready && Boolean(userId),
    queryFn: async (): Promise<ReadingProgress> => {
      if (!userId) return createDefaultProgress();
      const readVerses: Record<string, string> = {};
      for (let offset = 0; offset < 6236;) {
        const { data, error, count } = await supabase.from("reading_verses").select("surah_number, verse_number, read_day", { count: "exact" }).eq("user_id", userId).order("surah_number").order("verse_number").range(offset, offset + 999);
        if (error) throw new Error("Your saved progress could not be loaded. Please retry.");
        for (const v of data) readVerses[verseKey(v.surah_number, v.verse_number)] = v.read_day;
        offset += data.length;
        if (data.length === 0 || (count !== null && offset >= count)) break;
      }
      const goal = await supabase.from("reading_goals").select("daily_goal").eq("user_id", userId).maybeSingle();
      if (goal.error) throw new Error("Your saved goal could not be loaded. Please retry.");
      return { readVerses, dailyGoal: goal.data?.daily_goal ?? 20 };
    },
  });
  const progress = userId ? query.data ?? createDefaultProgress() : guestProgress;
  const mutation = useMutation({
    mutationFn: async (action: { surah: number; verse: number } | { goal: number }) => {
      if (!userId) return;
      if ("goal" in action) {
        const { error } = await supabase.from("reading_goals").upsert({ user_id: userId, daily_goal: action.goal });
        if (error) throw new Error("Your goal could not be saved. Please try again.");
      } else {
        const key = verseKey(action.surah, action.verse);
        const result = progress.readVerses[key]
          ? await supabase.from("reading_verses").delete().eq("user_id", userId).eq("surah_number", action.surah).eq("verse_number", action.verse)
          : await supabase.from("reading_verses").insert({ user_id: userId, surah_number: action.surah, verse_number: action.verse, read_day: localDayKey() });
        if (result.error) throw new Error("This verse could not be saved. Please try again.");
      }
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey }),
  });
  function toggleVerse(surah: number, verse: number) {
    if (userId) mutation.mutate({ surah, verse });
    else setGuestProgress((current) => toggleReadVerse(current, surah, verse));
  }
  function changeDailyGoal(goal: number) {
    if (userId) mutation.mutate({ goal });
    else setGuestProgress((current) => setDailyGoal(current, goal));
  }
  return { progress, toggleVerse, changeDailyGoal, signedIn: Boolean(userId), busy: !ready || (Boolean(userId) && query.isPending) || mutation.isPending, error: query.error?.message ?? mutation.error?.message ?? "", retry: () => void query.refetch() };
}
