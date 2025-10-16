import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

// Helpers localStorage
const saveUser = (u) => localStorage.setItem('user', JSON.stringify(u));
const loadUser = () => {
  try { return JSON.parse(localStorage.getItem('user')) || null; }
  catch { return null; }
};

// Auth: login
 const loginUser = createAsyncThunk(
  'auth/login',
  async ({ email, password }) => {
    const res = await fetch(
      `http://localhost:3001/users?email=${encodeURIComponent(email)}&password=${encodeURIComponent(password)}`
    );
    const users = await res.json();
    if (!Array.isArray(users) || users.length === 0) {
      throw new Error('Email ou mot de passe incorrect');
    }
    const u = users[0];
    const userNorm = { ...u, isAdmin: u.isAdmin ?? (u.role === 'Admin') };
    saveUser(userNorm);
    return userNorm;
  }
);

// Auth: register
const registerUser = createAsyncThunk(
  'auth/register',
  async (userData) => {
    const resCheck = await fetch('http://localhost:3001/users?email=' + encodeURIComponent(userData.email));
    const check = await resCheck.json();
    if (Array.isArray(check) && check.length > 0) {
      throw new Error('Un utilisateur avec cet email existe déjà');
    }
    const payload = {
      role: userData.role || 'Visiteur',
      status: 'active',
      isAdmin: false,
      avatar: '',
      ...userData
    };
    const res = await fetch('http://localhost:3001/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const newUser = await res.json();
    const userNorm = { ...newUser, isAdmin: newUser.isAdmin ?? (newUser.role === 'Admin') };
    saveUser(userNorm);
    return userNorm;
  }
);

// ADMIN: fetch all users
 const fetchUsers = createAsyncThunk(
  'auth/fetchUsers',
  async () => {
    const res = await fetch('http://localhost:3001/users');
    const list = await res.json();
    return list.map(u => ({ ...u, isAdmin: u.isAdmin ?? (u.role === 'Admin') }));
  }
);

// ADMIN: fetch users only if list empty (évite recharges)
 const fetchUsersIfNeeded = createAsyncThunk(
  'auth/fetchUsersIfNeeded',
  async (_, { getState, dispatch }) => {
    const hasUsers = (getState().auth?.users || []).length > 0;
    if (!hasUsers) {
      await dispatch(fetchUsers());
    }
    return true;
  }
);

// ADMIN: update role
 const updateUserRole = createAsyncThunk(
  'auth/updateUserRole',
  async ({ id, role }, { getState }) => {
    const current = getState().auth.user;
    if (!current?.isAdmin) throw new Error('Action réservée aux administrateurs');
    const res = await fetch(`http://localhost:3001/users/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role, isAdmin: role === 'Admin' })
    });
    const updated = await res.json();
    return { ...updated, isAdmin: updated.isAdmin ?? (updated.role === 'Admin') };
  }
);

// ADMIN: delete user
 const deleteUser = createAsyncThunk(
  'auth/deleteUser',
  async (id, { getState }) => {
    const current = getState().auth.user;
    if (!current?.isAdmin) throw new Error('Action réservée aux administrateurs');
    await fetch(`http://localhost:3001/users/${id}`, { method: 'DELETE' });
    return id;
  }
);

// ADMIN: validate user (status -> validated)
 const validateUser = createAsyncThunk(
  'auth/validateUser',
  async (id, { getState }) => {
    const current = getState().auth.user;
    if (!current?.isAdmin) throw new Error('Action réservée aux administrateurs');
    const res = await fetch(`http://localhost:3001/users/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'validated' })
    });
    const updated = await res.json();
    return { ...updated, isAdmin: updated.isAdmin ?? (updated.role === 'Admin') };
  }
);

// ADMIN: disable user (status -> disabled)
const disableUser = createAsyncThunk(
  'auth/disableUser',
  async (id, { getState }) => {
    const current = getState().auth.user;
    if (!current?.isAdmin) throw new Error('Action réservée aux administrateurs');
    const res = await fetch(`http://localhost:3001/users/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'disabled' })
    });
    const updated = await res.json();
    return { ...updated, isAdmin: updated.isAdmin ?? (updated.role === 'Admin') };
  }
);

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: loadUser(),
    isAuthenticated: !!loadUser(),
    users: [],
    loading: false,
    error: null
  },
  reducers: {
    setUser: (state, action) => {
      const u = action.payload;
      const norm = u ? { ...u, isAdmin: u.isAdmin ?? (u.role === 'Admin') } : null;
      state.user = norm;
      state.isAuthenticated = !!norm;
      if (norm) saveUser(norm);
    },
    logout: (state) => {
      state.user = null;
      state.isAuthenticated = false;
      state.error = null;
      localStorage.removeItem('user');
    },
    clearError: (state) => {
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      // login
      .addCase(loginUser.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.user = action.payload; state.isAuthenticated = true; state.loading = false; state.error = null;
      })
      .addCase(loginUser.rejected, (state, action) => { state.loading = false; state.error = action.error.message; })
      // register
      .addCase(registerUser.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.user = action.payload; state.isAuthenticated = true; state.loading = false; state.error = null;
      })
      .addCase(registerUser.rejected, (state, action) => { state.loading = false; state.error = action.error.message; })
      // fetch users
      .addCase(fetchUsers.pending, (state) => { state.loading = true; })
      .addCase(fetchUsers.fulfilled, (state, action) => {
        state.loading = false; state.users = action.payload;
      })
      .addCase(fetchUsers.rejected, (state, action) => { state.loading = false; state.error = action.error.message; })
      .addCase(fetchUsersIfNeeded.fulfilled, () => { /* no-op */ })
      // update role
      .addCase(updateUserRole.fulfilled, (state, action) => {
        const idx = state.users.findIndex(u => u.id === action.payload.id);
        if (idx !== -1) state.users[idx] = action.payload;
        if (state.user?.id === action.payload.id) {
          state.user = action.payload; saveUser(action.payload);
        }
      })
      .addCase(updateUserRole.rejected, (state, action) => { state.error = action.error.message; })
      // validate
      .addCase(validateUser.fulfilled, (state, action) => {
        const idx = state.users.findIndex(u => u.id === action.payload.id);
        if (idx !== -1) state.users[idx] = action.payload;
        if (state.user?.id === action.payload.id) {
          state.user = action.payload; saveUser(action.payload);
        }
      })
      .addCase(validateUser.rejected, (state, action) => { state.error = action.error.message; })
      // disable
      .addCase(disableUser.fulfilled, (state, action) => {
        const idx = state.users.findIndex(u => u.id === action.payload.id);
        if (idx !== -1) state.users[idx] = action.payload;
        if (state.user?.id === action.payload.id) {
          state.user = action.payload; saveUser(action.payload);
        }
      })
      .addCase(disableUser.rejected, (state, action) => { state.error = action.error.message; })
      // delete
      .addCase(deleteUser.fulfilled, (state, action) => {
        const deletedId = action.payload;
        state.users = state.users.filter(u => u.id !== deletedId);
        if (state.user?.id === deletedId) {
          state.user = null; state.isAuthenticated = false; localStorage.removeItem('user');
        }
      })
      .addCase(deleteUser.rejected, (state, action) => { state.error = action.error.message; });
  }
});

export const { setUser, logout, clearError } = authSlice.actions;
export default authSlice.reducer;
export {
  loginUser,
  registerUser,
  fetchUsers,
  fetchUsersIfNeeded,
  updateUserRole,
  deleteUser,
  validateUser,
  disableUser
};
