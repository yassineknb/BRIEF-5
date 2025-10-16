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
// Si dispo, décommente pour hydrater les profils participants
// import { fetchUsers } from '../store/slices/authSlice';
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

  const [section, setSection] = useState('dashboard');

  useEffect(() => {
    if (user === undefined) return;
    if (!isAdmin) {
      navigate('/');
      return;
    }
    // Hydratation initiale (les dérivations se mettront à jour automatiquement)
    dispatch(fetchStartups()).unwrap().catch(() => {});
    dispatch(fetchEvents()).unwrap().catch(() => {});
    dispatch(fetchDashboardStats()).unwrap().catch(() => {});
    dispatch(fetchSectorDistribution()).unwrap().catch(() => {});
    dispatch(fetchRecentActivity()).unwrap().catch(() => {});
    // Option: hydrater les users pour noms/emails des participants
    // dispatch(fetchUsers()).unwrap().catch(() => {});
  }, [dispatch, isAdmin, navigate, user]); // [web:6]

  const refreshAll = () => {
    // Bouton manuel si tu conserves des stats serveur
    dispatch(fetchDashboardStats());
    dispatch(fetchSectorDistribution());
    dispatch(fetchRecentActivity());
  };

  // KPI dérivés (toujours live)
  const totalStartups = startups.length; // [web:59]
  const totalEvents = events.length; // [web:59]
  const totalParticipants = useMemo(
    () => (events || []).reduce((sum, ev) => sum + (ev.participants?.length || 0), 0),
    [events]
  ); // [web:69]

  const unvalidatedStartups = useMemo(
    () => (startups || []).filter(s => s.status !== 'validated').length,
    [startups]
  ); // [web:59]
  const pendingEvents = useMemo(
    () => (events || []).filter(e => e.status !== 'validated').length,
    [events]
  ); // [web:59]

  // Chart: répartition secteurs dérivée, labels sûrs
  const sectorDistributionData = useMemo(() => {
    const counts = (startups || []).reduce((acc, s) => {
      const key = String(s?.sector ?? 'Autre').trim() || 'Autre';
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    }, {});
    return Object.entries(counts).map(([name, value]) => ({
      name, label: name, value: Number(value), count: Number(value)
    }));
  }, [startups]); // [web:59][web:88]

  // Activité récente: uniquement startups et événements (10 derniers par date)
  const recentActivity = useMemo(() => {
    const parseTs = (d) => (d ? new Date(d).getTime() : 0);
    const list = [
      ...(startups || []).map(s => ({
        ts: parseTs(s.createdAt || s.updatedAt),
        time: s.createdAt || s.updatedAt || '',
        icon: '🚀',
        color: 'text-blue-600',
        label: s.name || 'Startup',
        description: s.sector ? `Secteur: ${s.sector}` : 'Nouvelle startup'
      })),
      ...(events || []).map(ev => ({
        ts: parseTs(ev.createdAt || ev.updatedAt || ev.date),
        time: ev.createdAt || ev.updatedAt || ev.date || '',
        icon: '🗓️',
        color: 'text-yellow-600',
        label: ev.title || 'Événement',
        description: ev.city ? `Ville: ${ev.city}` : 'Événement'
      }))
    ];
    return list
      .filter(it => it.ts > 0)
      .sort((a, b) => b.ts - a.ts)
      .slice(0, 10)
      .map(({ ts, ...rest }) => ({
        ...rest,
        time: rest.time ? new Date(rest.time).toLocaleString() : ''
      }));
  }, [startups, events]); // [web:59]

  // Participants: liste live depuis events.participants, join facultatif avec users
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
  }, [events, users]); // [web:59][web:6]

  const participantsList = useMemo(
    () => Array.from(participantsDict.values()).sort((a, b) => b.count - a.count).slice(0, 50),
    [participantsDict]
  ); // [web:59]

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
                    Vue d’ensemble des indicateurs clés.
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
                {/* Chart */}
                <div className="bg-white rounded-2xl p-6 shadow-card border border-gray-100">
                  <div className="font-semibold mb-4">Répartition par secteur</div>
                  {/* Si ton PieChart accepte nameKey/valueKey, décommente: */}
                  {/* <PieChart data={sectorDistributionData} nameKey="name" valueKey="value" /> */}
                  <PieChart data={sectorDistributionData} />
                </div>

                {/* Activité récente: startups + événements uniquement */}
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
                  <div key={s.id} className="bg-white p-4 rounded-xl shadow">
                    <div className="font-bold">{s.name}</div>
                    <div className="text-gray-600 text-sm">{s.sector}</div>
                    <div className="text-gray-400 text-xs">{s.city}</div>
                    <div className="text-xs text-gray-500">{s.description}</div>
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
                  <div key={ev.id} className="bg-white p-4 rounded-xl shadow">
                    <div className="font-bold">{ev.title}</div>
                    <div className="text-gray-600 text-sm">{ev.date}</div>
                    <div className="text-gray-400 text-xs">{ev.city || ev.location}</div>
                    <div className="text-xs text-gray-500">{ev.description}</div>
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
