import {useEffect, useState} from 'react';
import {formatDateVN} from './dateUtils.js';

const CURRENT_USER = 'Nam';

export default function MyBookingsView() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [confirmTarget, setConfirmTarget] = useState(null);
  const [cancelling, setCancelling] = useState(false);
  const [cancelError, setCancelError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    fetch(`/api/bookings?owner=${encodeURIComponent(CURRENT_USER)}`)
      .then((response) => {
        if (!response.ok) throw new Error('fetch');
        return response.json();
      })
      .then((data) => {
        if (!active) return;
        setBookings(Array.isArray(data) ? data : []);
      })
      .catch(() => {
        if (!active) return;
        setError('Không tải được lịch của bạn');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!confirmTarget) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape' && !cancelling) {
        setConfirmTarget(null);
        setCancelError('');
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [confirmTarget, cancelling]);

  const openCancelDialog = (booking) => {
    setNotice('');
    setCancelError('');
    setConfirmTarget(booking);
  };

  const closeCancelDialog = () => {
    if (cancelling) return;
    setConfirmTarget(null);
    setCancelError('');
  };

  const confirmCancel = async () => {
    if (!confirmTarget) return;
    setCancelling(true);
    setCancelError('');
    try {
      const response = await fetch(`/api/bookings/${confirmTarget.id}/cancel`, {
        method: 'PATCH',
      });
      const result = await response.json();
      if (!response.ok) {
        setCancelError(result.error || 'Không thể hủy lịch');
        return;
      }
      setBookings((current) =>
        current.map((item) =>
          item.id === confirmTarget.id ? {...item, status: 'cancelled'} : item,
        ),
      );
      setNotice(`Đã hủy lịch "${confirmTarget.title}"`);
      setConfirmTarget(null);
    } catch {
      setCancelError('Không thể kết nối tới máy chủ để hủy lịch');
    } finally {
      setCancelling(false);
    }
  };

  return (
    <section aria-labelledby="my-bookings-heading">
      <h1 id="my-bookings-heading" className="page-title">
        Lịch của tôi
      </h1>

      {error && (
        <p className="feedback-banner is-error" role="alert">
          {error}
        </p>
      )}

      {notice && (
        <p className="feedback-banner is-success" role="status">
          {notice}
        </p>
      )}

      {loading ? (
        <p className="empty-state">Đang tải lịch đã đặt...</p>
      ) : bookings.length === 0 ? (
        <p className="empty-state">Bạn chưa có lịch đặt phòng nào.</p>
      ) : (
        <div className="card-grid">
          {bookings.map((booking) => {
            const isBooked = booking.status === 'booked';
            return (
              <article key={booking.id} className="card booking-item-card">
                <h2 className="card-title">{booking.title}</h2>
                <p className="card-meta">{booking.roomName}</p>
                <p className="card-meta">
                  {formatDateVN(booking.date)} · {booking.startTime}–{booking.endTime}
                </p>
                <span className={`status-badge ${isBooked ? 'status-booked' : 'status-cancelled'}`}>
                  {isBooked ? 'Đã đặt' : 'Đã hủy'}
                </span>
                {isBooked && (
                  <div className="card-actions">
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() => openCancelDialog(booking)}
                    >
                      Hủy lịch
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {confirmTarget && (
        <div className="modal-backdrop" onClick={closeCancelDialog}>
          <div
            className="modal-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cancel-dialog-title"
            onClick={(event) => event.stopPropagation()}
          >
            <h2 id="cancel-dialog-title" className="modal-title">
              Xác nhận hủy lịch
            </h2>
            <p className="modal-body">
              Bạn có chắc chắn muốn hủy lịch <strong>{confirmTarget.title}</strong> ({confirmTarget.roomName},{' '}
              {formatDateVN(confirmTarget.date)} · {confirmTarget.startTime}–{confirmTarget.endTime}) không?
            </p>
            {cancelError && (
              <p className="form-message is-error" role="alert">
                {cancelError}
              </p>
            )}
            <div className="modal-actions">
              <button type="button" className="btn-neutral" onClick={closeCancelDialog} disabled={cancelling}>
                Giữ lại
              </button>
              <button type="button" className="btn-primary" onClick={confirmCancel} disabled={cancelling}>
                {cancelling ? 'Đang hủy...' : 'Xác nhận hủy'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
