import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

// GET all
 const fetchEvents = createAsyncThunk('events/fetchAll', async () => {
  const res = await fetch('http://localhost:3001/events');
  return await res.json();
});

// POST create
 const addEvent = createAsyncThunk('events/add', async (data) => {
  const payload = { status: 'pending', participants: [], ...data };
  const res = await fetch('http://localhost:3001/events', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload)
  });
  return await res.json();
});

// PATCH update
 const updateEvent = createAsyncThunk('events/update', async ({ id, ...data }) => {
  const res = await fetch(`http://localhost:3001/events/${id}`, {
    method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data)
  });
  return await res.json();
});

// DELETE remove
 const deleteEvent = createAsyncThunk('events/delete', async (id) => {
  await fetch(`http://localhost:3001/events/${id}`, { method: 'DELETE' });
  return id;
});

// PATCH validate
 const validateEvent = createAsyncThunk('events/validate', async (id) => {
  const res = await fetch(`http://localhost:3001/events/${id}`, {
    method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status: 'validated' })
  });
  return await res.json();
});

// JOIN participant
 const addParticipant = createAsyncThunk('events/addParticipant', async ({ eventId, userId }) => {
  const ev = await (await fetch(`http://localhost:3001/events/${eventId}`)).json();
  const set = new Set(ev.participants || []);
  set.add(userId);
  const res = await fetch(`http://localhost:3001/events/${eventId}`, {
    method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ participants: Array.from(set) })
  });
  return await res.json();
});

// LEAVE participant
 const removeParticipant = createAsyncThunk('events/removeParticipant', async ({ eventId, userId }) => {
  const ev = await (await fetch(`http://localhost:3001/events/${eventId}`)).json();
  const res = await fetch(`http://localhost:3001/events/${eventId}`, {
    method: 'PATCH', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ participants: (ev.participants || []).filter(id => id !== userId) })
  });
  return await res.json();
});

const eventsSlice = createSlice({
  name: 'events',
  initialState: { items: [], loading: false, error: null },
  reducers: {},
  extraReducers: (b) => {
    b.addCase(fetchEvents.pending, (s)=>{s.loading=true;})
     .addCase(fetchEvents.fulfilled, (s,a)=>{s.loading=false; s.items=a.payload;})
     .addCase(fetchEvents.rejected, (s,a)=>{s.loading=false; s.error=a.error.message;})

     .addCase(addEvent.fulfilled, (s,a)=>{s.items.push(a.payload);})
     .addCase(updateEvent.fulfilled, (s,a)=>{const i=s.items.findIndex(x=>x.id===a.payload.id); if(i>-1) s.items[i]=a.payload;})
     .addCase(deleteEvent.fulfilled, (s,a)=>{s.items=s.items.filter(x=>x.id!==a.payload);})
     .addCase(validateEvent.fulfilled, (s,a)=>{const i=s.items.findIndex(x=>x.id===a.payload.id); if(i>-1) s.items[i]=a.payload;})
     .addCase(addParticipant.fulfilled, (s,a)=>{const i=s.items.findIndex(x=>x.id===a.payload.id); if(i>-1) s.items[i]=a.payload;})
     .addCase(removeParticipant.fulfilled, (s,a)=>{const i=s.items.findIndex(x=>x.id===a.payload.id); if(i>-1) s.items[i]=a.payload;});
  }
});

export default eventsSlice.reducer;
export {
  fetchEvents, addEvent, updateEvent, deleteEvent, validateEvent,
  addParticipant, removeParticipant
};
