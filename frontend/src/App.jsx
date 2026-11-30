import { useContext, useEffect, useState } from "react";
import { AuthContext } from "./context/AuthContext";
import LandingPage from "./pages/LandingPage";
import AuthPage from "./pages/Auth";
import Dashboard from "./pages/Dashboard";
import LegalPage from "./pages/LegalPage";

// The legal pages have their own addresses (#privacy, #terms) so they can be
// linked from anywhere, signed in or not.
const LEGAL_HASHES = { "#privacy": "privacy", "#terms": "terms" };
const readLegalDoc = () => LEGAL_HASHES[window.location.hash] || null;

function App() {
  const { token, sessionExpired } = useContext(AuthContext);
  // null = landing page, "login" or "signup" = auth page opened on that tab.
  const [authMode, setAuthMode] = useState(null);
  const [legalDoc, setLegalDoc] = useState(readLegalDoc);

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
    <LandingPage onGetStarted={() => setAuthMode("signup")} onLogIn={() => setAuthMode("login")} />
  );
}

export default App;
