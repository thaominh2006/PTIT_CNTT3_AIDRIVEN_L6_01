import {createServer} from 'node:http';
import {db} from './db.js';

const send = (response, status, body) => {
  response.writeHead(status, {'content-type': 'application/json; charset=utf-8'});
  response.end(JSON.stringify(body));
};

const readJson = async (request) => {
  let raw = '';
  for await (const chunk of request) raw += chunk;
  return JSON.parse(raw || '{}');
};

createServer(async (request, response) => {
  const url = new URL(request.url, 'http://localhost');

  if (request.method === 'GET' && url.pathname === '/api/rooms') {
    const rooms = db.prepare('SELECT id, name, capacity FROM rooms ORDER BY id ASC').all();
    return send(response, 200, rooms);
  }

  if (request.method === 'GET' && url.pathname === '/api/bookings') {
    const conditions = [];
    const params = [];
    const owner = url.searchParams.get('owner');
    const roomId = url.searchParams.get('roomId');
    const date = url.searchParams.get('date');

    if (owner) {
      conditions.push('b.owner = ?');
      params.push(owner);
    }
    if (roomId) {
      const parsedRoomId = Number(roomId);
      if (!Number.isInteger(parsedRoomId) || parsedRoomId <= 0) {
        return send(response, 400, {error: 'Mã phòng không hợp lệ'});
      }
      conditions.push('b.room_id = ?');
      params.push(parsedRoomId);
    }
    if (date) {
      conditions.push('b.date = ?');
      params.push(date);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const bookings = db
      .prepare(`
        SELECT
          b.id,
          b.room_id AS roomId,
          r.name AS roomName,
          r.capacity AS roomCapacity,
          b.owner,
          b.title,
          b.date,
          b.start_time AS startTime,
          b.end_time AS endTime
        FROM bookings b
        JOIN rooms r ON r.id = b.room_id
        ${whereClause}
        ORDER BY b.date ASC, b.start_time ASC, b.id ASC
      `)
      .all(...params);
    return send(response, 200, bookings);
  }

  if (request.method === 'POST' && url.pathname === '/api/bookings') {
    let payload;
    try {
      payload = await readJson(request);
    } catch {
      return send(response, 400, {error: 'Dữ liệu gửi lên không hợp lệ'});
    }

    const {roomId, owner, title, date, startTime, endTime} = payload;
    const parsedRoomId = Number(roomId);
    const cleanOwner = typeof owner === 'string' ? owner.trim() : '';
    const cleanTitle = typeof title === 'string' ? title.trim() : '';

    if (
      !Number.isInteger(parsedRoomId) ||
      parsedRoomId <= 0 ||
      !cleanOwner ||
      !cleanTitle ||
      typeof date !== 'string' ||
      typeof startTime !== 'string' ||
      typeof endTime !== 'string' ||
      !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
      !/^\d{2}:\d{2}$/.test(startTime) ||
      !/^\d{2}:\d{2}$/.test(endTime) ||
      endTime <= startTime
    ) {
      return send(response, 400, {error: 'Thông tin chưa hợp lệ'});
    }

    const room = db.prepare('SELECT id FROM rooms WHERE id = ?').get(parsedRoomId);
    if (!room) {
      return send(response, 404, {error: 'Phòng họp không tồn tại'});
    }

    const clash = db
      .prepare('SELECT id FROM bookings WHERE room_id = ? AND date = ? AND start_time < ? AND end_time > ?')
      .get(parsedRoomId, date, endTime, startTime);
    if (clash) {
      return send(response, 409, {error: 'Phòng đã có người đặt trong giờ này'});
    }

    const result = db
      .prepare('INSERT INTO bookings (room_id, owner, title, date, start_time, end_time) VALUES (?, ?, ?, ?, ?, ?)')
      .run(parsedRoomId, cleanOwner, cleanTitle, date, startTime, endTime);

    return send(response, 201, {ok: true, id: Number(result.lastInsertRowid)});
  }

  const deleteMatch = url.pathname.match(/^\/api\/bookings\/(\d+)$/);
  if (request.method === 'DELETE' && deleteMatch) {
    const bookingId = Number(deleteMatch[1]);
    const existing = db.prepare('SELECT id, owner FROM bookings WHERE id = ?').get(bookingId);
    if (!existing) {
      return send(response, 404, {error: 'Không tìm thấy lịch đặt'});
    }
    const owner = url.searchParams.get('owner');
    if (owner && existing.owner !== owner) {
      return send(response, 403, {error: 'Bạn không có quyền hủy lịch này'});
    }
    db.prepare('DELETE FROM bookings WHERE id = ?').run(bookingId);
    return send(response, 200, {ok: true});
  }

  return send(response, 404, {error: 'Không tìm thấy'});
}).listen(5191, () => console.log('API: http://localhost:5191'));
