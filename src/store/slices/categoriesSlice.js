import { createSlice, createAsyncThunk, isAnyOf } from "@reduxjs/toolkit";

const BASE_URL = "http://localhost:3001";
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
  fetch(`${BASE_URL}${p}`, { method: "DELETE" }).then((r) => {
    if (!r.ok) throw new Error("Erreur réseau");
    return true;
  });

// Thunks
export const fetchCategories = createAsyncThunk(
  "categories/fetchCategories",
  async () => get("/categories")
);
export const addCategory = createAsyncThunk(
  "categories/addCategory",
  async (data) => post("/categories", data)
);
export const updateCategory = createAsyncThunk(
  "categories/updateCategory",
  async ({ id, ...data }) => patch(`/categories/${id}`, data)
);
export const deleteCategory = createAsyncThunk(
  "categories/deleteCategory",
  async (id) => {
    await del(`/categories/${id}`);
    return id;
  }
);

const initialState = {
  categories: [],
  loading: false,
  error: null,
  added: null,
};

const categoriesSlice = createSlice({
  name: "categories",
  initialState,
  reducers: {},
  extraReducers: (b) => {
    b
      // Fulfilled
      .addCase(fetchCategories.fulfilled, (s, a) => {
        s.loading = false;
        s.categories = a.payload;
      })
      .addCase(addCategory.fulfilled, (s, a) => {
        s.loading = false;
        s.categories.push(a.payload);
        s.added = a.payload;
      })
      .addCase(updateCategory.fulfilled, (s, a) => {
        s.loading = false;
        const i = s.categories.findIndex((c) => c.id === a.payload.id);
        if (i !== -1) s.categories[i] = a.payload;
      })
      .addCase(deleteCategory.fulfilled, (s, a) => {
        s.loading = false;
        s.categories = s.categories.filter((c) => c.id !== a.payload);
      })
      // Pending (any)
      .addMatcher(
        isAnyOf(
          fetchCategories.pending,
          addCategory.pending,
          updateCategory.pending,
          deleteCategory.pending
        ),
        (s) => {
          s.loading = true;
          s.error = null;
        }
      )
      // Rejected (any)
      .addMatcher(
        isAnyOf(
          fetchCategories.rejected,
          addCategory.rejected,
          updateCategory.rejected,
          deleteCategory.rejected
        ),
        (s, a) => {
          s.loading = false;
          s.error = a.error.message;
        }
      );
  },
});

export default categoriesSlice.reducer;
