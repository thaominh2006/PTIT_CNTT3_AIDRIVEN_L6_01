import {useEffect, useState} from 'react';
import DatePicker from './DatePicker.jsx';
import {DEFAULT_BOOKING_DATE} from './dateUtils.js';

const createInitialForm = () => ({
  roomId: '1',
  owner: 'Nam',
  title: '',
  date: DEFAULT_BOOKING_DATE,
  startTime: '09:00',
  endTime: '10:00',
});

export default function BookingForm({prefill}) {
  const [rooms, setRooms] = useState([]);
  const [form, setForm] = useState(createInitialForm);
  const [status, setStatus] = useState({type: '', text: ''});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    fetch('/api/rooms')
      .then((response) => response.json())
      .then((data) => {
        if (active && Array.isArray(data)) {
          setRooms(data);
        }
      })
      .catch(() => {
        if (active) {
          setStatus({type: 'error', text: 'Không tải được danh sách phòng họp'});
        }
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!prefill) return;
    setForm((current) => ({
      ...current,
      roomId: prefill.roomId ?? current.roomId,
      date: prefill.date ?? current.date,
    }));
    setStatus({type: '', text: ''});
  }, [prefill]);

  const field = (name) => ({
    value: form[name],
    onChange: (event) => setForm((current) => ({...current, [name]: event.target.value})),
  });

  const submit = async (event) => {
    event.preventDefault();
    if (!form.title.trim()) {
      setStatus({type: 'error', text: 'Vui lòng nhập nội dung cuộc họp'});
      return;
    }
    if (!form.date || !form.startTime || !form.endTime || form.endTime <= form.startTime) {
      setStatus({type: 'error', text: 'Giờ kết thúc phải sau giờ bắt đầu'});
      return;
    }

    setSubmitting(true);
    setStatus({type: '', text: ''});
    try {
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: {'content-type': 'application/json'},
        body: JSON.stringify({...form, title: form.title.trim()}),
      });
      const result = await response.json();
      if (response.ok) {
        setStatus({type: 'success', text: 'Đã đặt phòng'});
        setForm((current) => ({...current, title: ''}));
      } else {
        setStatus({type: 'error', text: result.error || 'Không thể đặt phòng'});
      }
    } catch {
      setStatus({type: 'error', text: 'Không thể kết nối tới máy chủ'});
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section aria-labelledby="booking-heading">
      <h1 id="booking-heading" className="page-title">
        Đặt phòng
      </h1>
      <form className="card booking-form-card" onSubmit={submit}>
        <div className="form-field">
          <label htmlFor="booking-room">Phòng</label>
          <select id="booking-room" className="form-control" {...field('roomId')}>
            {rooms.map((room) => (
              <option key={room.id} value={String(room.id)}>
                {room.name}
              </option>
            ))}
          </select>
        </div>

        <div className="form-field">
          <label htmlFor="booking-title">Nội dung</label>
          <input
            id="booking-title"
            className="form-control"
            placeholder="Nhập nội dung cuộc họp"
            {...field('title')}
          />
        </div>

        <div className="form-field">
          <label htmlFor="booking-date">Ngày</label>
          <DatePicker
            id="booking-date"
            variant="input"
            value={form.date}
            onChange={(nextDate) => setForm((current) => ({...current, date: nextDate}))}
          />
        </div>

        <div className="form-time-row">
          <div className="form-field">
            <label htmlFor="booking-start">Từ</label>
            <input id="booking-start" type="time" className="form-control" {...field('startTime')} />
          </div>
          <div className="form-field">
            <label htmlFor="booking-end">Đến</label>
            <input id="booking-end" type="time" className="form-control" {...field('endTime')} />
          </div>
        </div>

        <button type="submit" className="btn-primary" disabled={submitting}>
          {submitting ? 'Đang đặt...' : 'Đặt phòng'}
        </button>

        {status.text && (
          <p className={`form-message ${status.type === 'error' ? 'is-error' : 'is-success'}`} role="status">
            {status.text}
          </p>
        )}
      </form>
    </section>
  );
}
