import {useEffect, useRef, useState} from 'react';
import {
  formatDateVN,
  formatIsoDate,
  getMonthGrid,
  getTodayIsoDate,
  parseDateVN,
} from './dateUtils.js';

const WEEKDAYS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

function getInitialView(isoDate) {
  if (/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) {
    const [year, month] = isoDate.split('-').map(Number);
    return {year, month};
  }
  const now = new Date();
  return {year: now.getFullYear(), month: now.getMonth() + 1};
}

export default function DatePicker({value, onChange, variant = 'pill', id}) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(() => formatDateVN(value));
  const [view, setView] = useState(() => getInitialView(value));
  const containerRef = useRef(null);

  useEffect(() => {
    setDraft(formatDateVN(value));
    setView(getInitialView(value));
  }, [value]);

  useEffect(() => {
    if (!open) return undefined;
    const handlePointerDown = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const shiftMonth = (delta) => {
    setView((current) => {
      const nextDate = new Date(current.year, current.month - 1 + delta, 1);
      return {year: nextDate.getFullYear(), month: nextDate.getMonth() + 1};
    });
  };

  const selectDay = (day) => {
    const iso = formatIsoDate(view.year, view.month, day);
    onChange(iso);
    setOpen(false);
  };

  const selectToday = () => {
    onChange(getTodayIsoDate());
    setOpen(false);
  };

  const handleDraftChange = (event) => {
    const nextText = event.target.value;
    setDraft(nextText);
    const parsed = parseDateVN(nextText);
    if (parsed) {
      onChange(parsed);
    }
  };

  const handleDraftBlur = () => {
    const parsed = parseDateVN(draft);
    setDraft(formatDateVN(parsed || value));
  };

  const handleDraftKeyDown = (event) => {
    if (event.key === 'Enter' && !parseDateVN(draft)) {
      event.preventDefault();
      setDraft(formatDateVN(value));
    }
  };

  const cells = getMonthGrid(view.year, view.month);
  const todayIso = getTodayIsoDate();

  return (
    <div className="date-picker" ref={containerRef}>
      {variant === 'pill' ? (
        <button
          id={id}
          type="button"
          className="date-pill"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          aria-haspopup="dialog"
        >
          Ngày: {formatDateVN(value)}
        </button>
      ) : (
        <div className="date-input-wrap">
          <input
            id={id}
            type="text"
            inputMode="numeric"
            className="form-control date-text-input"
            value={draft}
            onChange={handleDraftChange}
            onBlur={handleDraftBlur}
            onKeyDown={handleDraftKeyDown}
            placeholder="DD/MM/YYYY"
            aria-label="Ngày (DD/MM/YYYY)"
          />
          <button
            type="button"
            className="date-calendar-btn"
            onClick={() => setOpen((prev) => !prev)}
            aria-label="Chọn ngày trên lịch"
            aria-expanded={open}
            aria-haspopup="dialog"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <rect x="2" y="3" width="12" height="11" rx="2" stroke="currentColor" strokeWidth="1.5" />
              <path d="M5 1.5V4M11 1.5V4M2 6.5H14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </button>
        </div>
      )}

      {open && (
        <div className="calendar-popover" role="dialog" aria-label="Chọn ngày">
          <div className="calendar-header">
            <button type="button" className="calendar-nav-btn" onClick={() => shiftMonth(-1)} aria-label="Tháng trước">
              ‹
            </button>
            <span className="calendar-title">
              Tháng {view.month}/{view.year}
            </span>
            <button type="button" className="calendar-nav-btn" onClick={() => shiftMonth(1)} aria-label="Tháng sau">
              ›
            </button>
          </div>
          <div className="calendar-grid calendar-weekdays">
            {WEEKDAYS.map((label) => (
              <span key={label} className="calendar-weekday">
                {label}
              </span>
            ))}
          </div>
          <div className="calendar-grid">
            {cells.map((day, index) => {
              if (!day) return <span key={`empty-${index}`} />;
              const iso = formatIsoDate(view.year, view.month, day);
              const isSelected = iso === value;
              const isToday = iso === todayIso;
              return (
                <button
                  key={iso}
                  type="button"
                  className={`calendar-day${isSelected ? ' selected' : ''}${isToday ? ' today' : ''}`}
                  onClick={() => selectDay(day)}
                  aria-label={formatDateVN(iso)}
                  aria-pressed={isSelected}
                >
                  {day}
                </button>
              );
            })}
          </div>
          <div className="calendar-footer">
            <button type="button" className="calendar-today-btn" onClick={selectToday}>
              Hôm nay ({formatDateVN(todayIso)})
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
