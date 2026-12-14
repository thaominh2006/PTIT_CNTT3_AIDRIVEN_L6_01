import {useEffect, useState} from 'react';
import BookingForm from './BookingForm.jsx';
import RoomsView from './RoomsView.jsx';
import MyBookingsView from './MyBookingsView.jsx';

const NAV_ITEMS = [
  {id: 'book', hash: '#dat-phong', label: 'Đặt phòng'},
  {id: 'rooms', hash: '#phong-hop', label: 'Phòng họp'},
  {id: 'my-bookings', hash: '#lich-cua-toi', label: 'Lịch của tôi'},
];

function tabFromHash(hash) {
  const matched = NAV_ITEMS.find((item) => item.hash === hash);
  return matched ? matched.id : 'book';
}

export default function App() {
  const [activeTab, setActiveTab] = useState(() => tabFromHash(window.location.hash));
  const [bookingPrefill, setBookingPrefill] = useState(null);

  useEffect(() => {
    const onHashChange = () => setActiveTab(tabFromHash(window.location.hash));
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = (tabId) => {
    const target = NAV_ITEMS.find((item) => item.id === tabId) || NAV_ITEMS[0];
    setActiveTab(target.id);
    if (window.location.hash !== target.hash) {
      window.history.pushState(null, '', target.hash);
    }
  };

  const handleBookRoom = (roomId, date) => {
    setBookingPrefill({roomId, date, token: Date.now()});
    navigate('book');
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <a
            href="#dat-phong"
            className="brand"
            onClick={(event) => {
              event.preventDefault();
              navigate('book');
            }}
          >
            Đặt phòng họp
          </a>
          <nav className="nav-links" aria-label="Điều hướng chính">
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <a
                  key={item.id}
                  href={item.hash}
                  className={`nav-link${isActive ? ' active' : ''}`}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={(event) => {
                    event.preventDefault();
                    navigate(item.id);
                  }}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="page-container">
        {activeTab === 'book' && <BookingForm prefill={bookingPrefill} />}
        {activeTab === 'rooms' && <RoomsView onBookRoom={handleBookRoom} />}
        {activeTab === 'my-bookings' && <MyBookingsView />}
      </main>
    </div>
  );
}
