import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

const AccountContext = createContext<{ userId: string | null; ready: boolean }>({ userId: null, ready: false });

export function AccountProvider({ children }: { children: ReactNode }) {
  const [account, setAccount] = useState({ userId: null as string | null, ready: false });
  const queryClient = useQueryClient();
  useEffect(() => {
    let active = true;
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (!["INITIAL_SESSION", "SIGNED_IN", "SIGNED_OUT", "USER_UPDATED"].includes(event)) return;
      setAccount({ userId: session?.user.id ?? null, ready: true });
      if (event === "SIGNED_OUT") queryClient.clear();
      else if (event !== "INITIAL_SESSION") void queryClient.invalidateQueries({ queryKey: ["reading-progress"] });
    });
    void supabase.auth.getSession().then(({ data: session }) => {
      if (active) setAccount({ userId: session.session?.user.id ?? null, ready: true });
    });
    return () => { active = false; data.subscription.unsubscribe(); };
  }, [queryClient]);
  return <AccountContext.Provider value={account}>{children}</AccountContext.Provider>;
}

export function useAccount() { return useContext(AccountContext); }