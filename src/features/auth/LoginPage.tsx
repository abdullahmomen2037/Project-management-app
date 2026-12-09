import { useQuery } from "@tanstack/react-query";
import { LogIn } from "lucide-react";
import { useState } from "react";
import { useAuth } from "../../app/providers/AuthProvider";
import { blocksClient } from "../../lib/blocks/client";
import { isLoginConfigured } from "../../lib/blocks/config";
import { useT } from "../../lib/i18n/LocalizationProvider";
import { Alert } from "../../shared/ui/Alert";

export function LoginPage({ returnTo }: { returnTo?: string }) {
  const { login } = useAuth();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | undefined>();
  const { t } = useT();
  const configured = isLoginConfigured();

  const signup = useQuery({
    queryFn: async () => {
      const answer = (await blocksClient.iam.signupSettings.get()) as Record<string, unknown>;
      return Boolean(answer?.isSignUpEnable ?? answer?.isEmailPasswordSignUpEnabled);
    },
    queryKey: ["iam", "signup-settings"],
    staleTime: 5 * 60_000
  });
  const signupOn = signup.data === true;

  async function handleLogin() {
    setError(undefined);
    setPending(true);
    try {
      await login(returnTo);
    } catch (caught) {
      console.error("Sign-in could not be opened", caught);
      setError(t("auth.startFailed"));
      setPending(false);
    }
  }

  return (
    <div className="auth-screen">
      <div className="auth-card">
        <div className="auth-brand"><span className="brand-mark"><LogoMark /></span><span>{t("app.name")}</span></div>
        <h2>{t("auth.welcome")}</h2>
        <p>{t("auth.subtitle")}</p>
        {!configured ? <Alert tone="warn">{t("auth.notConfigured")}</Alert> : null}
        {error ? <Alert tone="error">{error}</Alert> : null}
        <button className="primary-button auth-submit" disabled={!configured || pending} onClick={handleLogin}>
          <LogIn size={18} /> {pending ? t("auth.redirecting") : signupOn ? t("auth.continueSignup") : t("auth.continue")}
        </button>
      </div>
    </div>
  );
}

function LogoMark() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
      <path d="M4 20h16M7 20V9M12 20V4M17 20v-7" />
    </svg>
  );
}
