const API_URL = import.meta.env.VITE_API_URL;

// Called when the API answers 401 (token missing or expired), so the app can
// log out instead of silently showing empty data. Registered by AuthProvider.
let onUnauthorized = () => {};
export const setUnauthorizedHandler = (handler) => {
  onUnauthorized = handler;
};

// Shared fetch wrapper: always returns parsed JSON, or { error } on failure.
const request = async (path, { method = "GET", body, token } = {}) => {
  const headers = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    return { error: "Can't reach the server. Check your connection." };
  }

  const data = await res.json().catch(() => null);

  if (res.status === 401 && token) {
    onUnauthorized();
  }

  if (!res.ok) {
    return { error: data?.error || "Something went wrong." };
  }

  return data;
};

export const register = (data) =>
  request("/auth/register", { method: "POST", body: data });

export const login = (data) =>
  request("/auth/login", { method: "POST", body: data });

// Opens a fresh demo account with sample data. `today` is the visitor's local
// date (YYYY-MM-DD), so the sample data lines up with their calendar.
export const startDemo = (today) =>
  request("/auth/demo", { method: "POST", body: { today } });

export const getExpenses = (token, filters = {}) => {
  const params = new URLSearchParams();

  for (const key of [
    "category_id",
    "start_date",
    "end_date",
    "limit",
    "offset",
    "sort_by",
    "sort_order",
  ]) {
    if (filters[key]) params.append(key, filters[key]);
  }

  const query = params.toString();
  return request(`/expenses${query ? `?${query}` : ""}`, { token });
};

export const createExpense = (data, token) =>
  request("/expenses", { method: "POST", body: data, token });

export const updateExpense = (id, data, token) =>
  request(`/expenses/${id}`, { method: "PUT", body: data, token });

export const deleteExpense = (id, token) =>
  request(`/expenses/${id}`, { method: "DELETE", token });

// INCOME FUNCTIONS

export const getIncomes = (token, filters = {}) => {
  const params = new URLSearchParams();
  for (const key of ["start_date", "end_date", "limit", "offset"]) {
    if (filters[key]) params.append(key, filters[key]);
  }
  const query = params.toString();
  return request(`/incomes${query ? `?${query}` : ""}`, { token });
};

export const createIncome = (data, token) =>
  request("/incomes", { method: "POST", body: data, token });

export const updateIncome = (id, data, token) =>
  request(`/incomes/${id}`, { method: "PUT", body: data, token });

export const deleteIncome = (id, token) =>
  request(`/incomes/${id}`, { method: "DELETE", token });

// YOUR DATA AND ACCOUNT

export const exportMyData = (token) => request("/profile/export", { token });

export const deleteAccount = (password, token) =>
  request("/profile", { method: "DELETE", body: { password }, token });

// GST/HST SUMMARY — asOf is the user's local "today" (YYYY-MM-DD)

export const getTaxSummary = (token, asOf) =>
  request(`/tax/summary?as_of=${encodeURIComponent(asOf)}`, { token });

export const getT2125 = (token, year) => request(`/tax/t2125?year=${Number(year)}`, { token });

// TAX PROFILE

export const getProfile = (token) => request("/profile", { token });

export const saveProfile = (data, token) =>
  request("/profile", { method: "PUT", body: data, token });

export const getCategories = (token) => request("/categories", { token });

// BUDGET FUNCTIONS

export const getBudget = (token) => request("/budgets", { token });

export const saveBudget = (amount, token) =>
  request("/budgets", { method: "POST", body: { amount }, token });
