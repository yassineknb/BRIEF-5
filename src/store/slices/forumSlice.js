import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

// Récupérer tous les messages du forum
const fetchForumMessages = createAsyncThunk(
  'forum/fetchForumMessages',
  async () => {
    const res = await fetch('http://localhost:3001/forumMessages');
    return await res.json();
  }
);

// Ajouter un nouveau message
 const addForumMessage = createAsyncThunk(
  'forum/addForumMessage',
  async (msg) => {
    const res = await fetch('http://localhost:3001/forumMessages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(msg)
    });
    return await res.json();
  }
);

// Supprimer un message
 const deleteForumMessage = createAsyncThunk(
  'forum/deleteForumMessage',
  async (id) => {
    await fetch(`http://localhost:3001/forumMessages/${id}`, { method: 'DELETE' });
    return id;
  }
);

// Blocage/désactivation d'un utilisateur du forum
const blockForumUser = createAsyncThunk(
  'forum/blockForumUser',
  async (userId) => {
    // Ici, on met à jour l'utilisateur côté "users" (status : blocked)
    const res = await fetch(`http://localhost:3001/users/${userId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: "blocked" })
    });
    return await res.json();
  }
);

const forumSlice = createSlice({
  name: 'forum',
  initialState: {
    messages: [],
    loading: false,
    error: null
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchForumMessages.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchForumMessages.fulfilled, (state, action) => {
        state.loading = false;
        state.messages = action.payload;
      })
      .addCase(fetchForumMessages.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })
      .addCase(addForumMessage.pending, (state) => {
        state.loading = true;
      })
      .addCase(addForumMessage.fulfilled, (state, action) => {
        state.loading = false;
        state.messages.push(action.payload);
      })
      .addCase(addForumMessage.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })
      .addCase(deleteForumMessage.fulfilled, (state, action) => {
        state.messages = state.messages.filter(msg => msg.id !== action.payload);
      })
      .addCase(blockForumUser.fulfilled, (state, action) => {
        // Optionnel : notification/block UI
        // Ici tu ne modifies que les users, à gérer côté auth/users si besoin
      });
  }
});

export default forumSlice.reducer;
export {
  fetchForumMessages,
  addForumMessage,
  deleteForumMessage,
  blockForumUser
};
