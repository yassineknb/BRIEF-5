import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

// GET all
const fetchStartups = createAsyncThunk('startups/fetchAll', async () => {
  const res = await fetch('http://localhost:3001/startups');
  return await res.json();
});

// POST create
 const addStartup = createAsyncThunk('startups/add', async (data) => {
  const payload = { votes: 0, status: 'validated', image: '', website: '', ...data };
  const res = await fetch('http://localhost:3001/startups', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload)
  });
  return await res.json();
});

// PATCH update
 const updateStartup = createAsyncThunk('startups/update', async ({ id, ...data }) => {
  const res = await fetch(`http://localhost:3001/startups/${id}`, {
    method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data)
  });
  return await res.json();
});

// DELETE remove
 const deleteStartup = createAsyncThunk('startups/delete', async (id) => {
  await fetch(`http://localhost:3001/startups/${id}`, { method: 'DELETE' });
  return id;
});

// PATCH validate
const validateStartup = createAsyncThunk('startups/validate', async (id) => {
  const res = await fetch(`http://localhost:3001/startups/${id}`, {
    method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status: 'validated' })
  });
  return await res.json();
});

// PATCH vote (+1)
 const voteStartup = createAsyncThunk('startups/vote', async ({ id }) => {
  const current = await (await fetch(`http://localhost:3001/startups/${id}`)).json();
  const res = await fetch(`http://localhost:3001/startups/${id}`, {
    method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ votes: (current.votes || 0) + 1 })
  });
  return await res.json();
});

const startupsSlice = createSlice({
  name: 'startups',
  initialState: { items: [], loading: false, error: null },
  reducers: {},
  extraReducers: (b) => {
    b.addCase(fetchStartups.pending, (s)=>{s.loading=true;})
     .addCase(fetchStartups.fulfilled, (s,a)=>{s.loading=false; s.items=a.payload;})
     .addCase(fetchStartups.rejected, (s,a)=>{s.loading=false; s.error=a.error.message;})

     .addCase(addStartup.pending, (s)=>{s.loading=true;})
     .addCase(addStartup.fulfilled, (s,a)=>{s.loading=false; s.items.push(a.payload);})
     .addCase(addStartup.rejected, (s,a)=>{s.loading=false; s.error=a.error.message;})

     .addCase(updateStartup.fulfilled, (s,a)=>{const i=s.items.findIndex(x=>x.id===a.payload.id); if(i>-1) s.items[i]=a.payload;})
     .addCase(deleteStartup.fulfilled, (s,a)=>{s.items=s.items.filter(x=>x.id!==a.payload);})
     .addCase(validateStartup.fulfilled, (s,a)=>{const i=s.items.findIndex(x=>x.id===a.payload.id); if(i>-1) s.items[i]=a.payload;})
     .addCase(voteStartup.fulfilled, (s,a)=>{const i=s.items.findIndex(x=>x.id===a.payload.id); if(i>-1) s.items[i]=a.payload;});
  }
});

export default startupsSlice.reducer;
export { fetchStartups, addStartup, updateStartup, deleteStartup, validateStartup, voteStartup };
