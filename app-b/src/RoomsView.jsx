import {useEffect, useState} from 'react';
import DatePicker from './DatePicker.jsx';
import {DEFAULT_ROOMS_DATE} from './dateUtils.js';

export default function RoomsView({onBookRoom}) {
  const [selectedDate, setSelectedDate] = useState(DEFAULT_ROOMS_DATE);
  const [rooms, setRooms] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    Promise.all([
      fetch('/api/rooms').then((response) => {
        if (!response.ok) throw new Error('rooms');
        return response.json();
      }),
      fetch(`/api/bookings?date=${encodeURIComponent(selectedDate)}&status=booked`).then((response) => {
        if (!response.ok) throw new Error('bookings');
        return response.json();
      }),
    ])
      .then(([roomsData, bookingsData]) => {
        if (!active) return;
        setRooms(Array.isArray(roomsData) ? roomsData : []);
        setBookings(Array.isArray(bookingsData) ? bookingsData : []);
      })
      .catch(() => {
        if (!active) return;
        setError('Không tải được thông tin phòng họp');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [selectedDate]);

  return (
    <section aria-labelledby="rooms-heading">
      <h1 id="rooms-heading" className="page-title">
        Phòng họp
      </h1>

      <div className="toolbar">
        <DatePicker variant="pill" value={selectedDate} onChange={setSelectedDate} />
      </div>

      {error && (
        <p className="feedback-banner is-error" role="alert">
          {error}
        </p>
      )}

      {loading && rooms.length === 0 ? (
        <p className="empty-state">Đang tải danh sách phòng họp...</p>
      ) : (
        <div className="card-grid">
          {rooms.map((room) => {
            const roomBookings = bookings.filter((booking) => booking.roomId === room.id);
            return (
              <article key={room.id} className="card room-card">
                <h2 className="card-title">{room.name}</h2>
                <p className="card-meta">Sức chứa: {room.capacity} người</p>
                {roomBookings.length === 0 ? (
                  <p className="card-meta">Còn trống cả ngày</p>
                ) : (
                  <ul className="slot-list">
                    {roomBookings.map((booking) => (
                      <li key={booking.id} className="card-meta">
                        {booking.startTime}–{booking.endTime} đã đặt
                      </li>
                    ))}
                  </ul>
                )}
                <div className="card-actions">
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={() => onBookRoom(String(room.id), selectedDate)}
                  >
                    Đặt phòng này
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
