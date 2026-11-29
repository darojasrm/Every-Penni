import { useContext, useMemo, useState } from "react";
import { login, register } from "../api/api";
import { AuthContext } from "../context/AuthContext";
import { ThemeContext } from "../context/ThemeContext";

export default function AuthPage() {
  const { saveToken, sessionExpired } = useContext(AuthContext);
  const { darkMode, toggleDarkMode } = useContext(ThemeContext);

  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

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
    return false;
  }, [
    loading,
    email,
    password,
    confirmPassword,
    passwordLongEnough,
    passwordsMatch,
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
        const data = await register({ email, password });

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

  const passwordInputClasses = `w-full border rounded-lg p-3 pr-20 focus:outline-none focus:ring-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-400 transition-colors ${
    !isLogin && password && !passwordLongEnough
      ? "border-red-300 dark:border-red-500 focus:ring-red-300"
      : "border-gray-300 dark:border-gray-600 focus:ring-emerald-400"
  }`;

  const confirmPasswordInputClasses = `w-full border rounded-lg p-3 pr-20 focus:outline-none focus:ring-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-400 transition-colors ${
    !isLogin && confirmPassword && !passwordsMatch
      ? "border-red-300 dark:border-red-500 focus:ring-red-300"
      : "border-gray-300 dark:border-gray-600 focus:ring-emerald-400"
  }`;

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 flex items-center justify-center px-4 py-8 transition-colors">
      <div className="w-full max-w-md bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 sm:p-8 transition-colors">
        <div className="flex justify-end mb-4">
          <button
            type="button"
            onClick={toggleDarkMode}
            className="bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-white px-3 py-2 rounded-lg text-sm hover:opacity-90 transition"
          >
            {darkMode ? "☀️ Light" : "🌙 Dark"}
          </button>
        </div>

        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 w-14 h-14 rounded-2xl bg-emerald-500 text-white flex items-center justify-center text-xl font-bold shadow">
            EP
          </div>

          <h1 className="text-3xl font-bold text-gray-800 dark:text-white">
            Every Penni
          </h1>

          <p className="text-gray-500 dark:text-gray-300 mt-2">
            Every penni counts.
          </p>
        </div>

        <div className="flex bg-gray-100 dark:bg-gray-900 rounded-lg p-1 mb-6 transition-colors">
          <button
            type="button"
            onClick={() => handleModeChange("login")}
            className={`w-1/2 py-2 rounded-md text-sm font-medium transition ${
              isLogin
                ? "bg-white dark:bg-gray-700 shadow text-gray-800 dark:text-white"
                : "text-gray-500 dark:text-gray-400"
            }`}
          >
            Login
          </button>

          <button
            type="button"
            onClick={() => handleModeChange("signup")}
            className={`w-1/2 py-2 rounded-md text-sm font-medium transition ${
              !isLogin
                ? "bg-white dark:bg-gray-700 shadow text-gray-800 dark:text-white"
                : "text-gray-500 dark:text-gray-400"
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
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">
              Email
            </label>

            <input
              type="email"
              placeholder="you@example.com"
              className="w-full border border-gray-300 dark:border-gray-600 rounded-lg p-3 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-400 transition-colors"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoFocus
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">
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
                className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-emerald-500 dark:text-emerald-400 hover:underline"
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>

            {!isLogin && (
              <p
                className={`mt-2 text-xs ${
                  password && !passwordLongEnough
                    ? "text-red-500 dark:text-red-400"
                    : "text-gray-500 dark:text-gray-400"
                }`}
              >
                Password must be at least {passwordMinLength} characters.
              </p>
            )}
          </div>

          {!isLogin && (
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">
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
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-emerald-500 dark:text-emerald-400 hover:underline"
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

          <button
            type="submit"
            disabled={isLogin ? loginDisabled : signupDisabled}
            className="w-full bg-emerald-500 text-white py-3 rounded-lg font-medium hover:bg-emerald-600 transition disabled:opacity-60 disabled:cursor-not-allowed"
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

        <p className="text-sm text-gray-500 dark:text-gray-400 text-center mt-6">
          {isLogin ? "Don't have an account?" : "Already have an account?"}{" "}
          <button
            type="button"
            onClick={() => handleModeChange(isLogin ? "signup" : "login")}
            className="text-emerald-500 dark:text-emerald-400 hover:underline font-medium"
          >
            {isLogin ? "Sign up" : "Login"}
          </button>
        </p>
      </div>
    </div>
  );
}
