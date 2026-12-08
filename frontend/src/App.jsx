import { useContext, useEffect, useRef, useState } from "react";
import { AuthContext } from "./context/AuthContext";
import { startDemo } from "./api/api";
import { toLocalDateString } from "./utils/dates";
import LandingPage from "./pages/LandingPage";
import AuthPage from "./pages/Auth";
import Dashboard from "./pages/Dashboard";
import LegalPage from "./pages/LegalPage";

// The legal pages have their own addresses (#privacy, #terms) so they can be
// linked from anywhere, signed in or not.
const LEGAL_HASHES = { "#privacy": "privacy", "#terms": "terms" };
const readLegalDoc = () => LEGAL_HASHES[window.location.hash] || null;

// A link to "/?demo" (e.g. from a portfolio) opens the demo straight away.
const demoRequestedInUrl = () => new URLSearchParams(window.location.search).has("demo");

function App() {
  const { token, sessionExpired, saveToken } = useContext(AuthContext);
  // null = landing page, "login" or "signup" = auth page opened on that tab.
  const [authMode, setAuthMode] = useState(null);
  const [legalDoc, setLegalDoc] = useState(readLegalDoc);

  // Demo: loading starts true when the address asks for it, and the effect
  // below does the request. inFlight stops React's development double-run from
  // creating two demo accounts.
  const [demo, setDemo] = useState(() => ({
    loading: !token && demoRequestedInUrl(),
    error: "",
  }));
  const inFlight = useRef(false);

  useEffect(() => {
    if (!demo.loading || inFlight.current) return;
    inFlight.current = true;
    startDemo(toLocalDateString()).then((res) => {
      inFlight.current = false;
      // Drop ?demo so a reload doesn't open a second demo account.
      if (demoRequestedInUrl()) {
        window.history.replaceState(null, "", window.location.pathname + window.location.hash);
      }
      if (res.error) {
        setDemo({ loading: false, error: res.error });
      } else {
        setDemo({ loading: false, error: "" });
        saveToken(res.token);
      }
    });
  }, [demo.loading, saveToken]);

  // Forget the login/sign-up screen once someone is signed in, so logging out
  // (or deleting the account) lands on the home page, not on a stale form.
  // React's pattern for adjusting state when a value changes, without an effect.
  const [lastToken, setLastToken] = useState(token);
  if (token !== lastToken) {
    setLastToken(token);
    if (token) setAuthMode(null);
  }

  useEffect(() => {
    const onHashChange = () => {
      setLegalDoc(readLegalDoc());
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  if (legalDoc) {
    return (
      <LegalPage
        doc={legalDoc}
        onBack={() => {
          // Back to wherever the user came from (the app, sign-up or the landing page).
          window.history.replaceState(null, "", window.location.pathname + window.location.search);
          setLegalDoc(null);
        }}
      />
    );
  }

  if (token) {
    return <Dashboard />;
  }
  if (authMode || sessionExpired) {
    return (
      <AuthPage
        key={authMode || "login"}
        initialMode={authMode || "login"}
        onBack={sessionExpired ? undefined : () => setAuthMode(null)}
      />
    );
  }

  return (
    <LandingPage
      onGetStarted={() => setAuthMode("signup")}
      onLogIn={() => setAuthMode("login")}
      onTryDemo={() => setDemo({ loading: true, error: "" })}
      demoLoading={demo.loading}
      demoError={demo.error}
    />
  );
}

export default App;
