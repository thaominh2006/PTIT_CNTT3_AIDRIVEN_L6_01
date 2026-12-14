import {useEffect, useState} from 'react';
import {CURRENT_USER, formatDate, hasTimeOverlap, requestJson} from './utils.js';

export default function BookingForm({
  rooms,
  bookings,
  form,
  onFieldChange,
  onBooked,
  onGoToMyBookings,
  titleInputRef,
}) {
  const [status, setStatus] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setStatus(null);
  }, [form.roomId]);

  useEffect(() => {
    if (rooms.length > 0 && !rooms.some((room) => String(room.id) === String(form.roomId))) {
      onFieldChange('roomId', String(rooms[0].id));
    }
  }, [rooms, form.roomId, onFieldChange]);

  const field = (name) => ({
    value: form[name],
    onChange: (event) => {
      if (status) setStatus(null);
      onFieldChange(name, event.target.value);
    },
  });

  const selectedRoom = rooms.find((room) => String(room.id) === String(form.roomId));
  const conflictingBooking = bookings.find(
    (booking) =>
      String(booking.roomId) === String(form.roomId) &&
      hasTimeOverlap(booking, form.date, form.startTime, form.endTime),
  );
  const invalidTimeRange = form.startTime && form.endTime && form.endTime <= form.startTime;

  const submit = async (event) => {
    event.preventDefault();
    if (!form.title.trim()) {
      setStatus({type: 'error', text: 'Vui lòng nhập nội dung cuộc họp'});
      titleInputRef?.current?.focus();
      return;
    }
    if (invalidTimeRange) {
      setStatus({type: 'error', text: 'Giờ kết thúc phải sau giờ bắt đầu'});
      return;
    }

    setSubmitting(true);
    setStatus(null);
    try {
      await requestJson('/api/bookings', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({...form, title: form.title.trim()}),
      });
      const roomLabel = selectedRoom ? selectedRoom.name : 'phòng họp';
      setStatus({
        type: 'success',
        text: `Đã đặt ${roomLabel} (${form.startTime} - ${form.endTime}, ngày ${formatDate(form.date)}).`,
      });
      onFieldChange('title', '');
      await onBooked?.();
    } catch (error) {
      setStatus({type: 'error', text: error.message});
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="card booking-card" aria-labelledby="booking-form-heading">
      <div className="card-header">
        <div>
          <h2 id="booking-form-heading">Đặt phòng</h2>
          <p className="muted">Người đặt: <strong>{CURRENT_USER}</strong></p>
        </div>
      </div>

      <form className="booking-form" onSubmit={submit} noValidate>
        <label className="field">
          <span>Phòng</span>
          <select {...field('roomId')} disabled={rooms.length === 0 || submitting}>
            {rooms.map((room) => (
              <option key={room.id} value={String(room.id)}>
                {room.name} ({room.capacity} người)
              </option>
            ))}
          </select>
        </label>

        <label className="field">
          <span>Nội dung</span>
          <input
            ref={titleInputRef}
            type="text"
            placeholder="VD: Họp sprint, Demo sản phẩm..."
            disabled={submitting}
            {...field('title')}
          />
        </label>

        <label className="field">
          <span>Ngày</span>
          <input type="date" disabled={submitting} {...field('date')} />
        </label>

        <div className="time-row">
          <label className="field">
            <span>Từ</span>
            <input type="time" disabled={submitting} {...field('startTime')} />
          </label>
          <label className="field">
            <span>Đến</span>
            <input type="time" disabled={submitting} {...field('endTime')} />
          </label>
        </div>

        {invalidTimeRange && (
          <p className="inline-hint inline-hint-warn">Giờ kết thúc cần lớn hơn giờ bắt đầu.</p>
        )}

        {!invalidTimeRange && conflictingBooking && (
          <p className="inline-hint inline-hint-warn">
            Khung giờ này trùng với lịch "{conflictingBooking.title}" ({conflictingBooking.startTime} - {conflictingBooking.endTime}) của {conflictingBooking.owner}.
          </p>
        )}

        <button className="btn btn-primary btn-block" type="submit" disabled={submitting || rooms.length === 0}>
          {submitting ? 'Đang đặt phòng...' : 'Đặt phòng'}
        </button>

        {status && (
          <div
            className={`alert ${status.type === 'success' ? 'alert-success' : 'alert-error'}`}
            role={status.type === 'success' ? 'status' : 'alert'}
          >
            <span>{status.text}</span>
            {status.type === 'success' && onGoToMyBookings && (
              <button type="button" className="link-button" onClick={onGoToMyBookings}>
                Xem Lịch của tôi
              </button>
            )}
          </div>
        )}
      </form>
    </section>
  );
}
