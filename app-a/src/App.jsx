import {useCallback, useEffect, useState} from 'react';
import MyBookingsPage from './MyBookingsPage.jsx';
import RoomsPage from './RoomsPage.jsx';
import {CURRENT_USER, requestJson} from './utils.js';

const getTabFromHash = () =>
  window.location.hash === '#lich-cua-toi' ? 'my-bookings' : 'rooms';

export default function App() {
  const [activeTab, setActiveTab] = useState(getTabFromHash);
  const [rooms, setRooms] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadData = useCallback(async () => {
    try {
      setError('');
      const [roomsData, bookingsData] = await Promise.all([
        requestJson('/api/rooms'),
        requestJson('/api/bookings'),
      ]);
      setRooms(roomsData);
      setBookings(bookingsData);
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    const onHashChange = () => setActiveTab(getTabFromHash());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const switchTab = (tab) => {
    setActiveTab(tab);
    const nextHash = tab === 'my-bookings' ? '#lich-cua-toi' : '#phong-hop';
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
    loadData();
  };

  const myBookings = bookings.filter((booking) => booking.owner === CURRENT_USER);

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-header-inner">
          <div className="brand">
            <h1>Đặt phòng họp</h1>
            <span className="user-pill">Tài khoản: {CURRENT_USER}</span>
          </div>

          <nav className="nav-tabs" aria-label="Điều hướng chính">
            <button
              type="button"
              className={`nav-tab ${activeTab === 'rooms' ? 'nav-tab-active' : ''}`}
              aria-current={activeTab === 'rooms' ? 'page' : undefined}
              onClick={() => switchTab('rooms')}
            >
              Phòng họp
            </button>
            <button
              type="button"
              className={`nav-tab ${activeTab === 'my-bookings' ? 'nav-tab-active' : ''}`}
              aria-current={activeTab === 'my-bookings' ? 'page' : undefined}
              onClick={() => switchTab('my-bookings')}
            >
              <span>Lịch của tôi</span>
              <span className="tab-count">{myBookings.length}</span>
            </button>
          </nav>
        </div>
      </header>

      <main className="app-main">
        {activeTab === 'rooms' ? (
          <RoomsPage
            rooms={rooms}
            bookings={bookings}
            loading={loading}
            error={error}
            onBooked={loadData}
            onGoToMyBookings={() => switchTab('my-bookings')}
          />
        ) : (
          <MyBookingsPage
            bookings={myBookings}
            loading={loading}
            error={error}
            onCancelled={loadData}
            onGoToRooms={() => switchTab('rooms')}
          />
        )}
      </main>
    </div>
  );
}
