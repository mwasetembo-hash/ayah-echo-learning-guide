import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { LovableMark } from "@lovable.dev/cloud-auth-js/react";
import { lovable } from "@/integrations/lovable";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";

export function ProgressAccount({ signedIn }: { signedIn: boolean }) {
  const [error, setError] = useState("");
  const queryClient = useQueryClient();
  async function signIn(provider: "google" | "lovable") {
    setError("");
    try {
      const result = await lovable.auth.signInWithOAuth(provider, { redirect_uri: window.location.origin });
      if (result.error) setError("Sign-in was not completed. Please try again.");
    } catch { setError("Sign-in is unavailable right now. Please try again."); }
  }
  async function signOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    const { error: signOutError } = await supabase.auth.signOut();
    if (signOutError) setError("Sign-out failed. Please try again.");
  }
  return <div className="progress-account">
    <p>{signedIn ? "Your progress is saved privately with your account and available on your phone." : "Try marking verses below. Sign in to save progress across visits and devices. Unsaved guest progress resets on refresh."}</p>
    {signedIn ? <Button variant="outline" type="button" onClick={() => void signOut()}>Sign out</Button> : <div className="account-buttons">
      <Button variant="outline" className="google-button" type="button" onClick={() => void signIn("google")}>
        <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/></svg>Continue with Google
      </Button>
      <Button variant="outline" type="button" onClick={() => void signIn("lovable")}><LovableMark className="size-[18px]" />Continue with Lovable</Button>
    </div>}
    {error ? <p role="alert">{error}</p> : null}
  </div>;
}