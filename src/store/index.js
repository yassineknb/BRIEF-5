import { configureStore } from '@reduxjs/toolkit';
import startupsReducer from './slices/startupSlice';
import eventsReducer from './slices/eventSlice';
import authReducer from './slices/authSlice';
import dashboardReducer from './slices/dashboardSlice';
import forumReducer from './slices/forumSlice';
import categoriesReducer from './slices/categoriesSlice'; // AJOUT

const store = configureStore({
  reducer: {
    startups: startupsReducer,
    events: eventsReducer,
    auth: authReducer,
    dashboard: dashboardReducer,
    forum: forumReducer,
    categories: categoriesReducer // AJOUT
  },
  // Optionnel: tu peux laisser le middleware par défaut
  middleware: (getDefaultMiddleware) => getDefaultMiddleware(),
  devTools: import.meta.env ? import.meta.env.MODE !== 'production' : true
});

export default store;
