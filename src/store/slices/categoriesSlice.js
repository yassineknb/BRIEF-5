import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

// GET - Toutes les catégories
const fetchCategories = createAsyncThunk(
  'categories/fetchCategories',
  async () => {
    const res = await fetch('http://localhost:3001/categories');
    return await res.json();
  }
);

// POST - Ajouter une catégorie
 const addCategory = createAsyncThunk(
  'categories/addCategory',
  async (categoryData) => {
    const res = await fetch('http://localhost:3001/categories', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(categoryData)
    });
    return await res.json();
  }
);

// PATCH - Modifier une catégorie
const updateCategory = createAsyncThunk(
  'categories/updateCategory',
  async ({ id, ...data }) => {
    const res = await fetch(`http://localhost:3001/categories/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return await res.json();
  }
);

// DELETE - Supprimer une catégorie
 const deleteCategory = createAsyncThunk(
  'categories/deleteCategory',
  async (id) => {
    await fetch(`http://localhost:3001/categories/${id}`, { method: 'DELETE' });
    return id;
  }
);

const categoriesSlice = createSlice({
  name: 'categories',
  initialState: {
    categories: [],
    loading: false,
    error: null,
    added: null
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      // FETCH
      .addCase(fetchCategories.pending, (state) => { state.loading = true; })
      .addCase(fetchCategories.fulfilled, (state, action) => {
        state.loading = false;
        state.categories = action.payload;
      })
      .addCase(fetchCategories.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })

      // ADD
      .addCase(addCategory.pending, (state) => { state.loading = true; })
      .addCase(addCategory.fulfilled, (state, action) => {
        state.loading = false;
        state.categories.push(action.payload);
        state.added = action.payload;
      })
      .addCase(addCategory.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })

      // UPDATE
      .addCase(updateCategory.pending, (state) => { state.loading = true; })
      .addCase(updateCategory.fulfilled, (state, action) => {
        state.loading = false;
        const idx = state.categories.findIndex(c => c.id === action.payload.id);
        if (idx !== -1) state.categories[idx] = action.payload;
      })
      .addCase(updateCategory.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })

      // DELETE
      .addCase(deleteCategory.pending, (state) => { state.loading = true; })
      .addCase(deleteCategory.fulfilled, (state, action) => {
        state.loading = false;
        state.categories = state.categories.filter(c => c.id !== action.payload);
      })
      .addCase(deleteCategory.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      });
  },
});

export default categoriesSlice.reducer;
export {
  fetchCategories,
  addCategory,
  updateCategory,
  deleteCategory
};
