import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchDashboardStats,
  fetchRecentActivity,
  fetchSectorDistribution
} from '../store/slices/dashboardSlice';
import { fetchStartups } from '../store/slices/startupSlice';
import { fetchEvents } from '../store/slices/eventSlice';
import { fetchForumMessages } from '../store/slices/forumSlice';
import Header from '../components/layout/Header';
import Footer from '../components/layout/Footer';
import PieChart from '../components/charts/PieChart';

export default function Dashboard() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { user, users = [] } = useSelector((state) => state.auth || {});
  const isAdmin = !!(user?.isAdmin || user?.role === 'Admin');

  const { loading } = useSelector((s) => s.dashboard || {});
  const startups = useSelector((s) => s.startups?.items || []);
  const events = useSelector((s) => s.events?.items || []);
  const forumMessages = useSelector((s) => s.forum?.messages || []);

  const [section, setSection] = useState('dashboard');

  useEffect(() => {
    if (user === undefined) return;
    if (!isAdmin) {
      navigate('/');
      return;
    }
    dispatch(fetchStartups()).unwrap().catch(() => {});
    dispatch(fetchEvents()).unwrap().catch(() => {});
    dispatch(fetchForumMessages()).unwrap().catch(() => {});
    dispatch(fetchDashboardStats()).unwrap().catch(() => {});
    dispatch(fetchSectorDistribution()).unwrap().catch(() => {});
    dispatch(fetchRecentActivity()).unwrap().catch(() => {});
  }, [dispatch, isAdmin, navigate, user]);

  const refreshAll = () => {
    dispatch(fetchDashboardStats());
    dispatch(fetchSectorDistribution());
    dispatch(fetchRecentActivity());
    dispatch(fetchStartups());
    dispatch(fetchEvents());
    dispatch(fetchForumMessages());
  };

  // KPI dérivés
  const totalStartups = startups.length;
  const totalEvents = events.length;
  const totalParticipants = useMemo(
    () => (events || []).reduce((sum, ev) => sum + (ev.participants?.length || 0), 0),
    [events]
  );

  const unvalidatedStartups = useMemo(
    () => (startups || []).filter(s => s.status !== 'validated').length,
    [startups]
  );
  const pendingEvents = useMemo(
    () => (events || []).filter(e => e.status !== 'validated').length,
    [events]
  );

  // Chart: répartition secteurs
  const sectorDistributionData = useMemo(() => {
    const counts = (startups || []).reduce((acc, s) => {
      const key = String(s?.sector ?? 'Autre').trim() || 'Autre';
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    }, {});
    return Object.entries(counts).map(([name, value]) => ({
      name, label: name, value: Number(value), count: Number(value)
    }));
  }, [startups]);

  // Activité récente: startups + événements + messages forum
  const recentActivity = useMemo(() => {
    const parseTs = (d) => (d ? new Date(d).getTime() : 0);
    
    const list = [
      // Startups
      ...(startups || []).map(s => ({
        ts: parseTs(s.createdAt || s.updatedAt),
        time: s.createdAt || s.updatedAt || '',
        icon: '🚀',
        color: 'text-blue-600',
        label: s.name || 'Startup',
        description: s.sector ? `Secteur: ${s.sector}` : 'Nouvelle startup'
      })),
      
      // Événements
      ...(events || []).map(ev => ({
        ts: parseTs(ev.createdAt || ev.updatedAt || ev.date),
        time: ev.createdAt || ev.updatedAt || ev.date || '',
        icon: '🗓️',
        color: 'text-yellow-600',
        label: ev.title || 'Événement',
        description: ev.city ? `Ville: ${ev.city}` : 'Événement'
      })),
      
      // Messages forum/discussion
      ...(forumMessages || []).map(msg => ({
  ts: parseTs(msg.createdAt || msg.time),
  time: msg.createdAt || msg.time || '',
  icon: '💬',
  color: 'text-green-600',
  label: msg.name || msg.userName || msg.userId || 'Discussion',
  description: msg.content || msg.message ? (msg.content || msg.message).substring(0, 60) + ((msg.content || msg.message).length > 60 ? '...' : '') : 'Nouveau message'
}))
    ];
    
    return list
      .filter(it => it.ts > 0)
      .sort((a, b) => b.ts - a.ts)
      .slice(0, 15)
      .map(({ ts, ...rest }) => ({
        ...rest,
        time: rest.time ? new Date(rest.time).toLocaleString() : ''
      }));
  }, [startups, events, forumMessages]);

  // Participants
  const participantsDict = useMemo(() => {
    const dict = new Map();
    const usersById = new Map((users || []).map(u => [u.id, u]));
    (events || []).forEach(ev => {
      (ev.participants || []).forEach(uid => {
        if (!dict.has(uid)) {
          dict.set(uid, { userId: uid, user: usersById.get(uid), count: 0, events: [] });
        }
        const entry = dict.get(uid);
        entry.count += 1;
        if (ev.title) entry.events.push(ev.title);
      });
    });
    return dict;
  }, [events, users]);

  const participantsList = useMemo(
    () => Array.from(participantsDict.values()).sort((a, b) => b.count - a.count).slice(0, 50),
    [participantsDict]
  );

  return (
    <div className="min-h-screen flex bg-gray-bg font-sans">
      {/* Sidebar */}
      <aside className="w-56 bg-[#171f2c] h-screen sticky top-0 flex flex-col justify-between">
        <div>
          <div className="text-white text-2xl font-bold px-6 py-6 flex items-center">
            <span className="text-blue-400">Morocco</span>Hub
          </div>
          <nav className="mt-4">
            <ul className="space-y-1">
              <li>
                <button
                  className={`w-full text-left flex items-center px-6 py-2 rounded-lg ${section === "dashboard"
                    ? 'bg-blue-hero text-white' : 'text-gray-300 hover:bg-gray-900'}`}
                  onClick={() => setSection("dashboard")}
                >
                  📊 <span className="ml-3">Dashboard</span>
                </button>
              </li>
              <li>
                <button
                  className={`w-full text-left flex items-center px-6 py-2 rounded-lg ${section === "startups"
                    ? 'bg-blue-hero text-white' : 'text-gray-300 hover:bg-gray-900'}`}
                  onClick={() => setSection("startups")}
                >
                  🏢 <span className="ml-3">Startups</span>
                </button>
              </li>
              <li>
                <button
                  className={`w-full text-left flex items-center px-6 py-2 rounded-lg ${section === "events"
                    ? 'bg-blue-hero text-white' : 'text-gray-300 hover:bg-gray-900'}`}
                  onClick={() => setSection("events")}
                >
                  🗓️ <span className="ml-3">Events</span>
                </button>
              </li>
              <li>
                <button
                  className={`w-full text-left flex items-center px-6 py-2 rounded-lg ${section === "participants"
                    ? 'bg-blue-hero text-white' : 'text-gray-300 hover:bg-gray-900'}`}
                  onClick={() => setSection("participants")}
                >
                  👥 <span className="ml-3">Participants</span>
                </button>
              </li>
            </ul>
          </nav>
        </div>
        <div className="flex items-center space-x-3 px-4 py-4 bg-[#161c28]">
          <img
            src={user?.avatar || "https://randomuser.me/api/portraits/men/75.jpg"}
            alt=""
            className="w-10 h-10 rounded-full border border-gray-500"
          />
          <div>
            <div className="text-white text-sm">{user?.name || 'Admin'}</div>
            <div className="text-gray-400 text-xs">{user?.role || 'Administrator'}</div>
          </div>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-h-screen">
        <Header />
        <main className="p-8 flex-1">
          {section === "dashboard" && (
            <>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h1 className="font-bold text-2xl">Dashboard</h1>
                  <div className="text-sm text-gray-500">
                    Vue d'ensemble des indicateurs clés.
                  </div>
                </div>
                <button
                  onClick={refreshAll}
                  className="bg-blue-hero text-white px-4 py-2 rounded-lg hover:bg-blue-600 disabled:opacity-60"
                  disabled={loading}
                >
                  {loading ? '...' : 'Rafraîchir'}
                </button>
              </div>

              {/* Stats Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
                <div className="bg-white rounded-2xl p-6 flex items-center gap-4 shadow-card border border-gray-100">
                  <div className="bg-blue-50 p-2 rounded-lg">
                    <span className="text-xl text-blue-600">🏢</span>
                  </div>
                  <div>
                    <div className="text-sm text-gray-500 mb-1">Total Startups</div>
                    <div className="text-xl font-bold">{totalStartups}</div>
                    <div className="text-xs text-gray-500 mt-1">
                      En attente: {unvalidatedStartups}
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-2xl p-6 flex items-center gap-4 shadow-card border border-gray-100">
                  <div className="bg-yellow-50 p-2 rounded-lg">
                    <span className="text-xl text-yellow-500">🗓️</span>
                  </div>
                  <div>
                    <div className="text-sm text-gray-500 mb-1">Total Events</div>
                    <div className="text-xl font-bold">{totalEvents}</div>
                    <div className="text-xs text-gray-500 mt-1">
                      À valider: {pendingEvents}
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-2xl p-6 flex items-center gap-4 shadow-card border border-gray-100">
                  <div className="bg-blue-50 p-2 rounded-lg">
                    <span className="text-xl text-blue-600">👥</span>
                  </div>
                  <div>
                    <div className="text-sm text-gray-500 mb-1">Participants</div>
                    <div className="text-xl font-bold">{totalParticipants}</div>
                  </div>
                </div>
              </div>

              {/* Chart + Activity */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="bg-white rounded-2xl p-6 shadow-card border border-gray-100">
                  <div className="font-semibold mb-4">Répartition par secteur</div>
                  <PieChart data={sectorDistributionData} />
                </div>

                <div className="bg-white rounded-2xl p-6 shadow-card border border-gray-100">
                  <div className="font-semibold mb-4">Activité récente</div>
                  <ul className="space-y-4">
                    {recentActivity.length === 0 ? (
                      <li className="text-gray-500 text-sm">Aucune activité récente</li>
                    ) : (
                      recentActivity.map((item, i) => (
                        <li key={i} className="flex items-start gap-3">
                          <div className={`mt-1 text-lg ${item.color}`}>{item.icon}</div>
                          <div className="flex-1">
                            <div className="font-medium">{item.label}</div>
                            <div className="text-gray-600 text-xs">{item.description}</div>
                          </div>
                          <div className="text-xs text-gray-400">{item.time}</div>
                        </li>
                      ))
                    )}
                  </ul>
                </div>
              </div>
            </>
          )}

          {section === "startups" && (
            <div>
              <h2 className="text-xl font-bold mb-4">Liste des Startups</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {startups.map(s => (
                  <div key={s.id} className="bg-white p-4 rounded-xl shadow flex flex-col gap-3">
                    <img
                      src={s.image || s.logo || "/default-logo.png"}
                      alt={s.name}
                      className="w-full h-32 object-cover rounded-lg"
                    />
                    <div className="font-bold text-lg">{s.name}</div>
                    <div className="text-gray-600 text-sm">{s.sector}</div>
                    <div className="text-gray-400 text-xs">📍 {s.city}</div>
                    <div className="text-xs text-gray-500 line-clamp-2">{s.description}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {section === "events" && (
            <div>
              <h2 className="text-xl font-bold mb-4">Liste des Événements</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {events.map(ev => (
                  <div key={ev.id} className="bg-white p-4 rounded-xl shadow flex flex-col gap-3">
                    <img
                      src={ev.image || "/api/placeholder/400/200"}
                      alt={ev.title}
                      className="w-full h-32 object-cover rounded-lg"
                    />
                    <div className="font-bold text-lg">{ev.title}</div>
                    <div className="text-gray-600 text-sm">📅 {ev.date}</div>
                    <div className="text-gray-400 text-xs">📍 {ev.city || ev.location}</div>
                    <div className="text-xs text-gray-500 line-clamp-2">{ev.description}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {section === "participants" && (
            <div>
              <h2 className="text-xl font-bold mb-4">Liste des Participants</h2>
              {participantsList.length === 0 ? (
                <div className="bg-white p-4 rounded-xl shadow text-gray-500 text-sm">
                  Aucun participant trouvé
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {participantsList.map(p => {
                    const u = p.user;
                    return (
                      <div key={p.userId} className="bg-white p-4 rounded-xl shadow flex items-center gap-3">
                        <img
                          src={u?.avatar || "https://randomuser.me/api/portraits/men/75.jpg"}
                          className="w-8 h-8 rounded-full"
                          alt=""
                        />
                        <div className="flex-1">
                          <div className="font-bold">{u?.name || `Utilisateur #${p.userId}`}</div>
                          <div className="text-gray-400 text-xs">{u?.email || 'email inconnu'}</div>
                          <div className="text-gray-500 text-xs">
                            Inscriptions: {p.count}{p.events?.length ? ` • ${p.events.slice(0,3).join(', ')}${p.events.length>3?'…':''}` : ''}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </main>
        <Footer />
      </div>
    </div>
  );
}
