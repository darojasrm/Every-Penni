import { useContext, useState } from "react";
import { AuthContext } from "./context/AuthContext";
import LandingPage from "./pages/LandingPage";
import AuthPage from "./pages/Auth";
import Dashboard from "./pages/Dashboard";

function App() {
  const { token, sessionExpired } = useContext(AuthContext);
  const [showAuth, setShowAuth] = useState(false);

  if (token) {
    return <Dashboard />;
  }
  if (showAuth || sessionExpired) {
    return <AuthPage />;
  }

  return <LandingPage onGetStarted={() => setShowAuth(true)} />;
}

export default App;
