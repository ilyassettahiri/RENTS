'use client';

import { useState } from 'react';
import PropTypes from 'prop-types';

import Menu from '@mui/material/Menu';
import Button from '@mui/material/Button';
import MenuItem from '@mui/material/MenuItem';

import { useTranslate } from 'src/locales/use-locales';

import Iconify from 'src/components/iconify';

// "Add to calendar" on the booking confirmation: an all-day event from pickup to return day
// with the company's address and phone and the booking number. Google Calendar (link) or an
// .ics file (Apple Calendar, Outlook, most phones). Built in the browser, nothing sent anywhere.

const day = (value) => String(value || '').slice(0, 10).replace(/-/g, ''); // 2026-09-01 -> 20260901

function nextDay(yyyymmdd) {
  const d = new Date(Date.UTC(+yyyymmdd.slice(0, 4), +yyyymmdd.slice(4, 6) - 1, +yyyymmdd.slice(6, 8) + 1));
  return d.toISOString().slice(0, 10).replace(/-/g, '');
}

// Text escaping for .ics values (RFC 5545)
const icsText = (s) => String(s || '').replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/([,;])/g, '\\$1');

// onSite: activities, tours and services (paid on site, no pickup)
export function calendarEvent({ bookingId, title, start, end, company, phone, address, pageUrl, onSite = false, t }) {
  const startDay = day(start);
  const lastDay = day(end) || startDay;
  return {
    startDay,
    endDay: nextDay(lastDay), // all-day events end the day after the last day
    summary: `${title} · RENTS.ma`,
    location: address || '',
    description: [
      bookingId ? `${t('calendarBooking')} #${bookingId}` : '',
      company ? `${t('calendarCompany')}: ${company}${phone ? ` (${phone})` : ''}` : '',
      t(onSite ? 'calendarPayOnSite' : 'calendarPayAtPickup'),
      pageUrl,
    ]
      .filter(Boolean)
      .join('\n'),
  };
}

export default function AddToCalendar({ bookingId, title, start, end, company, phone, address, onSite = false }) {
  const { t } = useTranslate();
  const [anchor, setAnchor] = useState(null);
  if (!day(start)) return null;

  const pageUrl = typeof window !== 'undefined' ? window.location.href.split('#')[0] : '';
  const ev = calendarEvent({ bookingId, title, start, end, company, phone, address, pageUrl, onSite, t });

  const google = `https://calendar.google.com/calendar/render?${new URLSearchParams({
    action: 'TEMPLATE',
    text: ev.summary,
    dates: `${ev.startDay}/${ev.endDay}`,
    details: ev.description,
    location: ev.location,
  }).toString()}`;

  const downloadIcs = () => {
    const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//RENTS.ma//Booking//EN',
      'CALSCALE:GREGORIAN',
      'BEGIN:VEVENT',
      `UID:booking-${bookingId || ev.startDay}@rents.ma`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${ev.startDay}`,
      `DTEND;VALUE=DATE:${ev.endDay}`,
      `SUMMARY:${icsText(ev.summary)}`,
      `LOCATION:${icsText(ev.location)}`,
      `DESCRIPTION:${icsText(ev.description)}`,
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');
    const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `rents-booking-${bookingId || ev.startDay}.ics`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
    setAnchor(null);
  };

  return (
    <>
      <Button
        variant="outlined"
        size="large"
        color="inherit"
        startIcon={<Iconify icon="solar:calendar-add-bold-duotone" />}
        onClick={(e) => setAnchor(e.currentTarget)}
        aria-haspopup="menu"
        aria-expanded={Boolean(anchor)}
        sx={{ px: 4, borderRadius: 1.5, textTransform: 'none' }}
      >
        {t('calendarAdd')}
      </Button>
      <Menu anchorEl={anchor} open={Boolean(anchor)} onClose={() => setAnchor(null)}>
        <MenuItem component="a" href={google} target="_blank" rel="noopener noreferrer" onClick={() => setAnchor(null)}>
          <Iconify icon="logos:google-calendar" width={20} sx={{ mr: 1.5 }} />
          Google Calendar
        </MenuItem>
        <MenuItem onClick={downloadIcs}>
          <Iconify icon="solar:calendar-bold-duotone" width={20} sx={{ mr: 1.5 }} />
          {t('calendarIcs')}
        </MenuItem>
      </Menu>
    </>
  );
}

AddToCalendar.propTypes = {
  bookingId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  title: PropTypes.string,
  start: PropTypes.string,
  end: PropTypes.string,
  company: PropTypes.string,
  phone: PropTypes.string,
  address: PropTypes.string,
  onSite: PropTypes.bool,
};
