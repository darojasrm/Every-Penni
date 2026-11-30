import { useContext, useMemo, useState } from "react";
import { login, register } from "../api/api";
import { AuthContext } from "../context/AuthContext";
import { ThemeContext } from "../context/ThemeContext";
import { ArrowLeft, Moon, Sun } from "lucide-react";
import Logo from "../components/ui/Logo";

export default function AuthPage({ initialMode = "login", onBack }) {
  const { saveToken, sessionExpired } = useContext(AuthContext);
  const { darkMode, toggleDarkMode } = useContext(ThemeContext);

  const [mode, setMode] = useState(initialMode);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [acceptTerms, setAcceptTerms] = useState(false);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [error, setError] = useState(
    sessionExpired ? "Your session expired. Please log in again." : "",
  );
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const isLogin = mode === "login";

  const passwordMinLength = 6;
  const passwordLongEnough = password.length >= passwordMinLength;
  const passwordsMatch = password === confirmPassword;

  const signupDisabled = useMemo(() => {
    if (loading) return true;
    if (!email || !password || !confirmPassword) return true;
    if (!passwordLongEnough) return true;
    if (!passwordsMatch) return true;
    if (!acceptTerms) return true;
    return false;
  }, [
    loading,
    email,
    password,
    confirmPassword,
    passwordLongEnough,
    passwordsMatch,
    acceptTerms,
  ]);

  const loginDisabled = useMemo(() => {
    return loading || !email || !password;
  }, [loading, email, password]);

  const resetMessages = () => {
    setError("");
    setSuccess("");
  };

  const handleModeChange = (newMode) => {
    setMode(newMode);
    setPassword("");
    setConfirmPassword("");
    setShowPassword(false);
    setShowConfirmPassword(false);
    resetMessages();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    resetMessages();

    if (!email || !password) {
      setError("Email and password are required.");
      return;
    }

    if (!isLogin && !passwordLongEnough) {
      setError(
        `Password must be at least ${passwordMinLength} characters long.`,
      );
      return;
    }

    if (!isLogin && !passwordsMatch) {
      setError("Passwords do not match.");
      return;
    }

    if (!isLogin && !acceptTerms) {
      setError("Please accept the terms of use and privacy policy.");
      return;
    }

    try {
      setLoading(true);

      if (isLogin) {
        const data = await login({ email, password });

        if (data.token) {
          saveToken(data.token);
        } else {
          setError(data.error || "Login failed.");
        }
      } else {
        const data = await register({ email, password, accept_terms: acceptTerms });

        if (data.user?.id || data.id) {
          setSuccess("Account created successfully. Please log in.");
          setMode("login");
          setPassword("");
          setConfirmPassword("");
          setShowPassword(false);
          setShowConfirmPassword(false);
        } else {
          setError(data.error || "Sign up failed.");
        }
      }
    } catch (err) {
      console.error(err);
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const passwordInputClasses = `w-full border rounded-lg p-3 pr-20 focus:outline-none focus:ring-2 bg-white dark:bg-stone-700 text-stone-900 dark:text-white placeholder-stone-400 dark:placeholder-stone-400 transition-colors ${
    !isLogin && password && !passwordLongEnough
      ? "border-red-300 dark:border-red-500 focus:ring-red-300"
      : "border-stone-300 dark:border-stone-600 focus:ring-brand-400"
  }`;

  const confirmPasswordInputClasses = `w-full border rounded-lg p-3 pr-20 focus:outline-none focus:ring-2 bg-white dark:bg-stone-700 text-stone-900 dark:text-white placeholder-stone-400 dark:placeholder-stone-400 transition-colors ${
    !isLogin && confirmPassword && !passwordsMatch
      ? "border-red-300 dark:border-red-500 focus:ring-red-300"
      : "border-stone-300 dark:border-stone-600 focus:ring-brand-400"
  }`;

  return (
    <div className="min-h-screen bg-stone-100 dark:bg-stone-900 flex items-center justify-center px-4 py-8 transition-colors">
      <div className="w-full max-w-md bg-white dark:bg-stone-800 rounded-2xl shadow-lg p-6 sm:p-8 transition-colors">
        <div className="flex items-center justify-between mb-4">
          {onBack ? (
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-sm text-stone-500 hover:bg-stone-100 dark:text-stone-400 dark:hover:bg-stone-700"
            >
              <ArrowLeft size={16} aria-hidden="true" />
              Back
            </button>
          ) : (
            <span />
          )}
          <button
            type="button"
            onClick={toggleDarkMode}
            aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
            className="rounded-lg p-2 text-stone-500 hover:bg-stone-100 dark:text-stone-400 dark:hover:bg-stone-700"
          >
            {darkMode ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </div>

        <div className="mb-8 flex flex-col items-center text-center">
          <h1 className="sr-only">Every Penni</h1>
          <Logo size="lg" />

          <p className="text-stone-500 dark:text-stone-300 mt-3">
            {isLogin ? "Welcome back." : "Free during early access. No card needed."}
          </p>
        </div>

        <div className="flex bg-stone-100 dark:bg-stone-900 rounded-lg p-1 mb-6 transition-colors">
          <button
            type="button"
            onClick={() => handleModeChange("login")}
            className={`w-1/2 py-2 rounded-md text-sm font-medium transition ${
              isLogin
                ? "bg-white dark:bg-stone-700 shadow text-stone-800 dark:text-white"
                : "text-stone-500 dark:text-stone-400"
            }`}
          >
            Login
          </button>

          <button
            type="button"
            onClick={() => handleModeChange("signup")}
            className={`w-1/2 py-2 rounded-md text-sm font-medium transition ${
              !isLogin
                ? "bg-white dark:bg-stone-700 shadow text-stone-800 dark:text-white"
                : "text-stone-500 dark:text-stone-400"
            }`}
          >
            Sign Up
          </button>
        </div>

        {error && (
          <div className="mb-4 rounded-lg bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 px-4 py-3 text-sm text-red-600 dark:text-red-300">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-4 rounded-lg bg-green-50 dark:bg-green-900/30 border border-green-200 dark:border-green-800 px-4 py-3 text-sm text-green-600 dark:text-green-300">
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-stone-700 dark:text-stone-200 mb-1">
              Email
            </label>

            <input
              type="email"
              placeholder="you@example.com"
              className="w-full border border-stone-300 dark:border-stone-600 rounded-lg p-3 bg-white dark:bg-stone-700 text-stone-900 dark:text-white placeholder-stone-400 dark:placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-brand-400 transition-colors"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoFocus
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-stone-700 dark:text-stone-200 mb-1">
              Password
            </label>

            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                className={passwordInputClasses}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />

              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-brand-500 dark:text-brand-400 hover:underline"
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>

            {!isLogin && (
              <p
                className={`mt-2 text-xs ${
                  password && !passwordLongEnough
                    ? "text-red-500 dark:text-red-400"
                    : "text-stone-500 dark:text-stone-400"
                }`}
              >
                Password must be at least {passwordMinLength} characters.
              </p>
            )}
          </div>

          {!isLogin && (
            <div>
              <label className="block text-sm font-medium text-stone-700 dark:text-stone-200 mb-1">
                Confirm Password
              </label>

              <div className="relative">
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="Confirm your password"
                  className={confirmPasswordInputClasses}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />

                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-brand-500 dark:text-brand-400 hover:underline"
                >
                  {showConfirmPassword ? "Hide" : "Show"}
                </button>
              </div>

              {confirmPassword && (
                <p
                  className={`mt-2 text-xs ${
                    passwordsMatch
                      ? "text-green-600 dark:text-green-400"
                      : "text-red-500 dark:text-red-400"
                  }`}
                >
                  {passwordsMatch
                    ? "Passwords match."
                    : "Passwords do not match."}
                </p>
              )}
            </div>
          )}

          {!isLogin && (
            <label className="flex items-start gap-2.5 text-sm text-stone-600 dark:text-stone-300">
              <input
                type="checkbox"
                checked={acceptTerms}
                onChange={(e) => setAcceptTerms(e.target.checked)}
                className="mt-0.5 h-4 w-4 shrink-0 accent-brand-600"
              />
              <span>
                I agree to the{" "}
                <a href="#terms" target="_blank" rel="noreferrer" className="font-medium text-brand-600 underline dark:text-brand-400">
                  terms of use
                </a>{" "}
                and the{" "}
                <a href="#privacy" target="_blank" rel="noreferrer" className="font-medium text-brand-600 underline dark:text-brand-400">
                  privacy policy
                </a>
                , including that my data is stored in the United States.
              </span>
            </label>
          )}

          <button
            type="submit"
            disabled={isLogin ? loginDisabled : signupDisabled}
            className="w-full bg-brand-600 text-white py-3 rounded-lg font-medium hover:bg-brand-700 transition disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading
              ? isLogin
                ? "Logging in..."
                : "Creating account..."
              : isLogin
                ? "Login"
                : "Create Account"}
          </button>
        </form>

        <p className="text-sm text-stone-500 dark:text-stone-400 text-center mt-6">
          {isLogin ? "Don't have an account?" : "Already have an account?"}{" "}
          <button
            type="button"
            onClick={() => handleModeChange(isLogin ? "signup" : "login")}
            className="text-brand-500 dark:text-brand-400 hover:underline font-medium"
          >
            {isLogin ? "Sign up" : "Login"}
          </button>
        </p>

        <p className="mt-4 text-center text-xs text-stone-400">
          <a href="#privacy" className="hover:underline">
            Privacy
          </a>
          {" · "}
          <a href="#terms" className="hover:underline">
            Terms
          </a>
        </p>
      </div>
    </div>
  );
}
