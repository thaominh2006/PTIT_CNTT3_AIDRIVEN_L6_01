import {useState} from 'react';
import {CURRENT_USER, formatDate, requestJson} from './utils.js';

export default function MyBookingsPage({bookings, loading, error, onCancelled, onGoToRooms}) {
  const [confirmingId, setConfirmingId] = useState(null);
  const [cancellingId, setCancellingId] = useState(null);
  const [feedback, setFeedback] = useState(null);

  const handleCancelBooking = async (booking) => {
    setCancellingId(booking.id);
    setFeedback(null);
    try {
      await requestJson(
        `/api/bookings/${booking.id}?owner=${encodeURIComponent(CURRENT_USER)}`,
        {method: 'DELETE'},
      );
      setConfirmingId(null);
      setFeedback({
        type: 'success',
        text: `Đã hủy lịch "${booking.title}" (${booking.roomName}, ${formatDate(booking.date)} ${booking.startTime} - ${booking.endTime}).`,
      });
      await onCancelled?.();
    } catch (cancelError) {
      setFeedback({type: 'error', text: cancelError.message});
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <section className="my-bookings-section" aria-labelledby="my-bookings-heading">
      <div className="section-toolbar">
        <div>
          <h2 id="my-bookings-heading">Lịch của tôi</h2>
          <p className="muted">
            Các lịch đặt phòng của <strong>{CURRENT_USER}</strong> ({bookings.length} lịch)
          </p>
        </div>
        <button type="button" className="btn btn-outline btn-sm" onClick={onGoToRooms}>
          + Đặt thêm phòng
        </button>
      </div>

      {error && (
        <div className="alert alert-error" role="alert">
          <span>{error}</span>
        </div>
      )}

      {feedback && (
        <div
          className={`alert ${feedback.type === 'success' ? 'alert-success' : 'alert-error'}`}
          role={feedback.type === 'success' ? 'status' : 'alert'}
        >
          <span>{feedback.text}</span>
        </div>
      )}

      {loading && bookings.length === 0 ? (
        <div className="card empty-card">Đang tải lịch đặt phòng của bạn...</div>
      ) : bookings.length === 0 ? (
        <div className="card empty-state">
          <p className="empty-title">Bạn chưa có lịch đặt phòng nào.</p>
          <p className="muted">Chuyển sang màn Phòng họp để xem phòng trống và đặt lịch mới.</p>
          <button type="button" className="btn btn-primary" onClick={onGoToRooms}>
            Đi tới Phòng họp
          </button>
        </div>
      ) : (
        <div className="my-booking-list">
          {bookings.map((booking) => {
            const isConfirming = confirmingId === booking.id;
            const isCancelling = cancellingId === booking.id;

            return (
              <article key={booking.id} className="card my-booking-card">
                <div className="my-booking-info">
                  <div className="my-booking-top">
                    <h3>{booking.title}</h3>
                    <span className="badge badge-room">
                      {booking.roomName} • {booking.roomCapacity} người
                    </span>
                  </div>
                  <div className="my-booking-details">
                    <span>Ngày: <strong>{formatDate(booking.date)}</strong></span>
                    <span>Giờ: <strong>{booking.startTime} - {booking.endTime}</strong></span>
                    <span>Người đặt: <strong>{booking.owner}</strong></span>
                  </div>
                </div>

                <div className="my-booking-actions">
                  {isConfirming ? (
                    <div className="confirm-group">
                      <span className="confirm-text">Hủy lịch này?</span>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        disabled={isCancelling}
                        onClick={() => handleCancelBooking(booking)}
                      >
                        {isCancelling ? 'Đang hủy...' : 'Xác nhận hủy'}
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        disabled={isCancelling}
                        onClick={() => setConfirmingId(null)}
                      >
                        Giữ lại
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      className="btn btn-danger-outline btn-sm"
                      onClick={() => {
                        setFeedback(null);
                        setConfirmingId(booking.id);
                      }}
                    >
                      Hủy lịch
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
