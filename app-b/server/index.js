import {createServer} from 'node:http';
import {db} from './db.js';

const send = (response, status, body) => {
  response.writeHead(status, {'content-type': 'application/json; charset=utf-8'});
  response.end(JSON.stringify(body));
};

const isValidIsoDate = (value) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split('-').map(Number);
  const parsed = new Date(Date.UTC(year, month - 1, day));
  return (
    parsed.getUTCFullYear() === year &&
    parsed.getUTCMonth() + 1 === month &&
    parsed.getUTCDate() === day
  );
};

const isValidTime = (value) => {
  if (!/^\d{2}:\d{2}$/.test(value)) return false;
  const [hours, minutes] = value.split(':').map(Number);
  return hours >= 0 && hours <= 23 && minutes >= 0 && minutes <= 59;
};

const bookingSelectSql = `
  SELECT
    b.id,
    b.room_id AS roomId,
    r.name AS roomName,
    r.capacity AS roomCapacity,
    b.owner,
    b.title,
    b.date,
    b.start_time AS startTime,
    b.end_time AS endTime,
    b.status
  FROM bookings b
  JOIN rooms r ON r.id = b.room_id
`;

const readJsonBody = async (request) => {
  let raw = '';
  for await (const chunk of request) raw += chunk;
  return JSON.parse(raw || '{}');
};

createServer(async (request, response) => {
  try {
    const url = new URL(request.url, 'http://localhost');

    if (request.method === 'GET' && url.pathname === '/api/rooms') {
      const rooms = db.prepare('SELECT id, name, capacity FROM rooms ORDER BY id ASC').all();
      return send(response, 200, rooms);
    }

    if (request.method === 'GET' && url.pathname === '/api/bookings') {
      const filters = [];
      const params = [];
      const date = url.searchParams.get('date');
      const owner = url.searchParams.get('owner');
      const status = url.searchParams.get('status');

      if (date) {
        filters.push('b.date = ?');
        params.push(date);
      }
      if (owner) {
        filters.push('b.owner = ?');
        params.push(owner);
      }
      if (status) {
        filters.push('b.status = ?');
        params.push(status);
      }

      const whereClause = filters.length > 0 ? `WHERE ${filters.join(' AND ')}` : '';
      const rows = db
        .prepare(`${bookingSelectSql} ${whereClause} ORDER BY b.date ASC, b.start_time ASC, b.end_time ASC, b.id ASC`)
        .all(...params);
      return send(response, 200, rows);
    }

    if (request.method === 'POST' && url.pathname === '/api/bookings') {
      let payload;
      try {
        payload = await readJsonBody(request);
      } catch {
        return send(response, 400, {error: 'Dữ liệu gửi lên không hợp lệ'});
      }

      const roomId = Number(payload.roomId);
      const owner = String(payload.owner ?? '').trim();
      const title = String(payload.title ?? '').trim();
      const date = String(payload.date ?? '').trim();
      const startTime = String(payload.startTime ?? '').trim();
      const endTime = String(payload.endTime ?? '').trim();

      if (
        !Number.isInteger(roomId) ||
        roomId <= 0 ||
        !owner ||
        !title ||
        !isValidIsoDate(date) ||
        !isValidTime(startTime) ||
        !isValidTime(endTime) ||
        endTime <= startTime
      ) {
        return send(response, 400, {error: 'Thông tin chưa hợp lệ'});
      }

      const room = db.prepare('SELECT id FROM rooms WHERE id = ?').get(roomId);
      if (!room) {
        return send(response, 400, {error: 'Phòng không tồn tại'});
      }

      const clash = db
        .prepare(
          "SELECT id FROM bookings WHERE room_id = ? AND date = ? AND status = 'booked' AND start_time < ? AND end_time > ?",
        )
        .get(roomId, date, endTime, startTime);
      if (clash) {
        return send(response, 409, {error: 'Phòng đã có người đặt trong giờ này'});
      }

      const result = db
        .prepare(
          "INSERT INTO bookings (room_id, owner, title, date, start_time, end_time, status) VALUES (?, ?, ?, ?, ?, ?, 'booked')",
        )
        .run(roomId, owner, title, date, startTime, endTime);

      return send(response, 201, {ok: true, id: Number(result.lastInsertRowid)});
    }

    const cancelMatch = url.pathname.match(/^\/api\/bookings\/(\d+)\/cancel$/);
    if ((request.method === 'PATCH' || request.method === 'POST') && cancelMatch) {
      const bookingId = Number(cancelMatch[1]);
      const existing = db.prepare('SELECT id FROM bookings WHERE id = ?').get(bookingId);
      if (!existing) {
        return send(response, 404, {error: 'Không tìm thấy lịch đặt'});
      }

      db.prepare("UPDATE bookings SET status = 'cancelled' WHERE id = ?").run(bookingId);
      const updated = db.prepare(`${bookingSelectSql} WHERE b.id = ?`).get(bookingId);
      return send(response, 200, {ok: true, booking: updated});
    }

    return send(response, 404, {error: 'Không tìm thấy'});
  } catch {
    return send(response, 500, {error: 'Đã xảy ra lỗi máy chủ'});
  }
}).listen(5191, () => console.log('API: http://localhost:5191'));
