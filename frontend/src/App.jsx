import { useContext, useState } from "react";
import { AuthContext } from "./context/AuthContext";
import LandingPage from "./pages/LandingPage";
import AuthPage from "./pages/Auth";
import Dashboard from "./pages/Dashboard";

function App() {
  const { token, sessionExpired } = useContext(AuthContext);
  // null = landing page, "login" or "signup" = auth page opened on that tab.
  const [authMode, setAuthMode] = useState(null);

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
