import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

// Config
const BASE_URL = "http://localhost:3001";

// localStorage helpers
const saveUser = (u) => localStorage.setItem("user", JSON.stringify(u));
const loadUser = () => {
  try {
    return JSON.parse(localStorage.getItem("user")) || null;
  } catch {
    return null;
  }
};
const normalizeUser = (u) =>
  u ? { ...u, isAdmin: Boolean(u.isAdmin ?? u.role === "Admin") } : null;

// Minimal fetch helpers
const j = (res) => {
  if (!res.ok) throw new Error("Erreur réseau");
  return res.json();
};
const get = (p) => fetch(`${BASE_URL}${p}`).then(j);
const post = (p, body) =>
  fetch(`${BASE_URL}${p}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  }).then(j);
const patch = (p, body) =>
  fetch(`${BASE_URL}${p}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  }).then(j);
const del = (p) =>
  fetch(`${BASE_URL}${p}`, { method: "DELETE" }).then((res) => {
    if (!res.ok) throw new Error("Erreur réseau");
    return true;
  });

// Admin guard
const ensureAdmin = (getState) => {
  const current = getState().auth?.user;
  if (!current?.isAdmin) throw new Error("Action réservée aux administrateurs");
};

// Thunks
export const loginUser = createAsyncThunk(
  "auth/login",
  async ({ email, password }) => {
    const users = await get(
      `/users?email=${encodeURIComponent(email)}&password=${encodeURIComponent(
        password
      )}`
    );
    if (!Array.isArray(users) || users.length === 0)
      throw new Error("Email ou mot de passe incorrect");
    const u = normalizeUser(users[0]);
    saveUser(u);
    return u;
  }
);

export const registerUser = createAsyncThunk(
  "auth/register",
  async (userData) => {
    const found = await get(
      `/users?email=${encodeURIComponent(userData.email)}`
    );
    if (Array.isArray(found) && found.length > 0)
      throw new Error("Un utilisateur avec cet email existe déjà");
    const payload = {
      role: userData.role || "Visiteur",
      status: "active",
      isAdmin: false,
      avatar: "",
      ...userData,
    };
    const created = normalizeUser(await post("/users", payload));
    saveUser(created);
    return created;
  }
);

export const fetchUsers = createAsyncThunk("auth/fetchUsers", async () => {
  const list = await get("/users");
  return list.map(normalizeUser);
});

export const fetchUsersIfNeeded = createAsyncThunk(
  "auth/fetchUsersIfNeeded",
  async (_, { getState, dispatch }) => {
    if ((getState().auth?.users || []).length === 0)
      await dispatch(fetchUsers());
    return true;
  }
);

export const updateUserRole = createAsyncThunk(
  "auth/updateUserRole",
  async ({ id, role }, { getState }) => {
    ensureAdmin(getState);
    const updated = await patch(`/users/${id}`, {
      role,
      isAdmin: role === "Admin",
    });
    return normalizeUser(updated);
  }
);

export const deleteUser = createAsyncThunk(
  "auth/deleteUser",
  async (id, { getState }) => {
    ensureAdmin(getState);
    await del(`/users/${id}`);
    return id;
  }
);

export const validateUser = createAsyncThunk(
  "auth/validateUser",
  async (id, { getState }) => {
    ensureAdmin(getState);
    const updated = await patch(`/users/${id}`, { status: "validated" });
    return normalizeUser(updated);
  }
);

export const disableUser = createAsyncThunk(
  "auth/disableUser",
  async (id, { getState }) => {
    ensureAdmin(getState);
    const updated = await patch(`/users/${id}`, { status: "disabled" });
    return normalizeUser(updated);
  }
);

// Slice
const cached = loadUser();

const authSlice = createSlice({
  name: "auth",
  initialState: {
    user: cached,
    isAuthenticated: !!cached,
    users: [],
    loading: false,
    error: null,
  },
  reducers: {
    setUser: (state, { payload }) => {
      const u = normalizeUser(payload);
      state.user = u;
      state.isAuthenticated = !!u;
      state.error = null;
      if (u) saveUser(u);
    },
    logout: (state) => {
      state.user = null;
      state.isAuthenticated = false;
      state.error = null;
      localStorage.removeItem("user");
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (b) => {
    const onUserUpdate = (state, { payload }) => {
      const idx = state.users.findIndex((u) => u.id === payload.id);
      if (idx !== -1) state.users[idx] = payload;
      if (state.user?.id === payload.id) {
        state.user = payload;
        saveUser(payload);
      }
    };

    b
      // login
      .addCase(loginUser.pending, (s) => {
        s.loading = true;
        s.error = null;
      })
      .addCase(loginUser.fulfilled, (s, a) => {
        s.loading = false;
        s.user = a.payload;
        s.isAuthenticated = true;
      })
      .addCase(loginUser.rejected, (s, a) => {
        s.loading = false;
        s.error = a.error.message;
      })
      // register
      .addCase(registerUser.pending, (s) => {
        s.loading = true;
        s.error = null;
      })
      .addCase(registerUser.fulfilled, (s, a) => {
        s.loading = false;
        s.user = a.payload;
        s.isAuthenticated = true;
      })
      .addCase(registerUser.rejected, (s, a) => {
        s.loading = false;
        s.error = a.error.message;
      })
      // fetch users
      .addCase(fetchUsers.pending, (s) => {
        s.loading = true;
        s.error = null;
      })
      .addCase(fetchUsers.fulfilled, (s, a) => {
        s.loading = false;
        s.users = a.payload;
      })
      .addCase(fetchUsers.rejected, (s, a) => {
        s.loading = false;
        s.error = a.error.message;
      })
      .addCase(fetchUsersIfNeeded.fulfilled, () => {})
      // role / validate / disable
      .addCase(updateUserRole.fulfilled, onUserUpdate)
      .addCase(updateUserRole.rejected, (s, a) => {
        s.error = a.error.message;
      })
      .addCase(validateUser.fulfilled, onUserUpdate)
      .addCase(validateUser.rejected, (s, a) => {
        s.error = a.error.message;
      })
      .addCase(disableUser.fulfilled, onUserUpdate)
      .addCase(disableUser.rejected, (s, a) => {
        s.error = a.error.message;
      })
      // delete
      .addCase(deleteUser.fulfilled, (s, a) => {
        const id = a.payload;
        s.users = s.users.filter((u) => u.id !== id);
        if (s.user?.id === id) {
          s.user = null;
          s.isAuthenticated = false;
          localStorage.removeItem("user");
        }
      })
      .addCase(deleteUser.rejected, (s, a) => {
        s.error = a.error.message;
      });
  },
});

export const { setUser, logout, clearError } = authSlice.actions;
export default authSlice.reducer;
