import {useCallback, useRef, useState} from 'react';
import BookingForm from './BookingForm.jsx';
import {CURRENT_USER, formatDate, getTodayIsoDate, hasTimeOverlap} from './utils.js';

const createInitialForm = () => ({
  roomId: '1',
  owner: CURRENT_USER,
  title: '',
  date: '2026-12-16',
  startTime: '09:00',
  endTime: '10:00',
});

export default function RoomsPage({rooms, bookings, loading, error, onBooked, onGoToMyBookings}) {
  const [form, setForm] = useState(createInitialForm);
  const [filterDate, setFilterDate] = useState('');
  const titleInputRef = useRef(null);

  const handleFieldChange = useCallback((name, value) => {
    setForm((prev) => ({...prev, [name]: value}));
  }, []);

  const handleSelectRoom = (roomId) => {
    setForm((prev) => ({...prev, roomId: String(roomId)}));
    titleInputRef.current?.focus();
  };

  const hasValidSlot = Boolean(form.date && form.startTime && form.endTime && form.endTime > form.startTime);

  return (
    <div className="rooms-layout">
      <section className="rooms-section" aria-labelledby="rooms-heading">
        <div className="section-toolbar">
          <div>
            <h2 id="rooms-heading">Danh sách phòng họp</h2>
            <p className="muted">
              {rooms.length} phòng họp • Xem lịch đã đặt và chọn phòng để đặt nhanh
            </p>
          </div>
          <div className="filter-bar">
            <label className="filter-label">
              <span>Lọc lịch ngày</span>
              <input
                type="date"
                value={filterDate}
                onChange={(event) => setFilterDate(event.target.value)}
                aria-label="Lọc lịch theo ngày"
              />
            </label>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => setFilterDate(getTodayIsoDate())}
            >
              Hôm nay
            </button>
            {filterDate && (
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setFilterDate('')}
              >
                Tất cả
              </button>
            )}
          </div>
        </div>

        {error && (
          <div className="alert alert-error" role="alert">
            <span>{error}</span>
          </div>
        )}

        {loading && rooms.length === 0 ? (
          <div className="card empty-card">Đang tải danh sách phòng họp...</div>
        ) : rooms.length === 0 ? (
          <div className="card empty-card">Chưa có phòng họp nào trong hệ thống.</div>
        ) : (
          <div className="room-grid">
            {rooms.map((room) => {
              const isSelected = String(room.id) === String(form.roomId);
              const roomBookings = bookings.filter((booking) => booking.roomId === room.id);
              const visibleBookings = filterDate
                ? roomBookings.filter((booking) => booking.date === filterDate)
                : roomBookings;
              const isBusyForSelectedSlot =
                hasValidSlot &&
                roomBookings.some((booking) =>
                  hasTimeOverlap(booking, form.date, form.startTime, form.endTime),
                );

              return (
                <article
                  key={room.id}
                  className={`card room-card ${isSelected ? 'room-card-selected' : ''}`}
                >
                  <div className="room-card-top">
                    <div>
                      <div className="room-title-row">
                        <h3>{room.name}</h3>
                        <span className="badge badge-neutral">{room.capacity} người</span>
                      </div>
                      {hasValidSlot && (
                        <span
                          className={`status-pill ${
                            isBusyForSelectedSlot ? 'status-busy' : 'status-free'
                          }`}
                        >
                          {isBusyForSelectedSlot
                            ? `Đã có lịch lúc ${form.startTime}-${form.endTime} (${formatDate(form.date)})`
                            : `Trống lúc ${form.startTime}-${form.endTime} (${formatDate(form.date)})`}
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      className={`btn btn-sm ${isSelected ? 'btn-selected' : 'btn-outline'}`}
                      onClick={() => handleSelectRoom(room.id)}
                    >
                      {isSelected ? 'Đang chọn' : 'Chọn phòng'}
                    </button>
                  </div>

                  <div className="room-schedule">
                    <div className="room-schedule-heading">
                      Lịch đã đặt {filterDate ? `ngày ${formatDate(filterDate)}` : ''} ({visibleBookings.length})
                    </div>
                    {visibleBookings.length === 0 ? (
                      <p className="muted schedule-empty">
                        {filterDate ? 'Không có lịch đặt trong ngày này.' : 'Chưa có lịch đặt nào.'}
                      </p>
                    ) : (
                      <ul className="schedule-list">
                        {visibleBookings.map((booking) => (
                          <li key={booking.id} className="schedule-item">
                            <div className="schedule-time">
                              <span>{formatDate(booking.date)}</span>
                              <strong>
                                {booking.startTime} - {booking.endTime}
                              </strong>
                            </div>
                            <div className="schedule-meta">
                              <span className="schedule-title">{booking.title}</span>
                              <span className="schedule-owner">
                                {booking.owner}
                                {booking.owner === CURRENT_USER && (
                                  <span className="badge badge-mine">Của tôi</span>
                                )}
                              </span>
                            </div>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <aside className="booking-sidebar">
        <BookingForm
          rooms={rooms}
          bookings={bookings}
          form={form}
          onFieldChange={handleFieldChange}
          onBooked={onBooked}
          onGoToMyBookings={onGoToMyBookings}
          titleInputRef={titleInputRef}
        />
      </aside>
    </div>
  );
}
