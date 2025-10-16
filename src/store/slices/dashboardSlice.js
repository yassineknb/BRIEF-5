import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

const fetchDashboardStats = createAsyncThunk('dashboard/fetchStats', async () => {
  const res = await fetch('http://localhost:3001/dashboardStats');
  return await res.json(); // { totalStartups, totalEvents, totalParticipants }
});

const fetchRecentActivity = createAsyncThunk('dashboard/fetchActivity', async () => {
  const res = await fetch('http://localhost:3001/activity');
  return await res.json(); // array
});

 const fetchSectorDistribution = createAsyncThunk('dashboard/fetchSectors', async () => {
  const res = await fetch('http://localhost:3001/sectorDistribution');
  return await res.json(); // [{label, value}]
});

const dashboardSlice = createSlice({
  name: 'dashboard',
  initialState: {
    stats: { totalStartups: 0, totalEvents: 0, totalParticipants: 0 },
    recentActivity: [],
    sectorDistribution: [],
    loading: false,
    error: null
  },
  reducers: {},
  extraReducers: (b) => {
    b.addCase(fetchDashboardStats.pending, (s)=>{s.loading=true;})
     .addCase(fetchDashboardStats.fulfilled, (s,a)=>{s.loading=false; s.stats=a.payload;})
     .addCase(fetchDashboardStats.rejected, (s,a)=>{s.loading=false; s.error=a.error.message;})

     .addCase(fetchRecentActivity.pending, (s)=>{s.loading=true;})
     .addCase(fetchRecentActivity.fulfilled, (s,a)=>{s.loading=false; s.recentActivity=a.payload;})
     .addCase(fetchRecentActivity.rejected, (s,a)=>{s.loading=false; s.error=a.error.message;})

     .addCase(fetchSectorDistribution.pending, (s)=>{s.loading=true;})
     .addCase(fetchSectorDistribution.fulfilled, (s,a)=>{s.loading=false; s.sectorDistribution=a.payload;})
     .addCase(fetchSectorDistribution.rejected, (s,a)=>{s.loading=false; s.error=a.error.message;});
  }
});

export default dashboardSlice.reducer;
export { fetchDashboardStats, fetchRecentActivity, fetchSectorDistribution };
