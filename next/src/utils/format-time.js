import dayjs from 'dayjs';
import duration from 'dayjs/plugin/duration';
import relativeTime from 'dayjs/plugin/relativeTime';
import isBetweenPlugin from 'dayjs/plugin/isBetween';
import isSameOrAfter from 'dayjs/plugin/isSameOrAfter';
import isSameOrBefore from 'dayjs/plugin/isSameOrBefore';

dayjs.extend(duration);
dayjs.extend(relativeTime);
dayjs.extend(isBetweenPlugin);
dayjs.extend(isSameOrAfter);
dayjs.extend(isSameOrBefore);

// ----------------------------------------------------------------------

export function fDate(date, newFormat) {
  const formatStr = newFormat || 'DD MMM YYYY';
  return date ? dayjs(date).format(formatStr) : '';
}

export function fTime(date, newFormat) {
  const formatStr = newFormat || 'h:mm A';
  return date ? dayjs(date).format(formatStr) : '';
}

export function fDateTime(date, newFormat) {
  const formatStr = newFormat || 'DD MMM YYYY h:mm A';
  return date ? dayjs(date).format(formatStr) : '';
}

export function fTimestamp(date) {
  return date ? dayjs(date).valueOf() : '';
}

export function fToNow(date) {
  return date ? dayjs(date).fromNow() : '';
}

export function isBetween(inputDate, startDate, endDate) {
  return dayjs(inputDate).isBetween(startDate, endDate, null, '[]');
}

export function isAfterDate(startDate, endDate) {
  return dayjs(startDate).isAfter(endDate);
}

export function capitalizeFirstLetter(string) {
  if (!string) return '';
  return string.charAt(0).toUpperCase() + string.slice(1).toLowerCase();
}

// ----------------------------------------------------------------------

/**
 * Date format strings
 */
export const formatStr = {
  dateTime: 'DD MMM YYYY h:mm A', // 17 Apr 2022 12:00 AM
  date: 'DD MMM YYYY', // 17 Apr 2022
  time: 'h:mm A', // 12:00 AM
  split: {
    dateTime: 'DD/MM/YYYY h:mm A', // 17/04/2022 12:00 AM
    date: 'DD/MM/YYYY', // 17/04/2022
  },
  paramCase: {
    dateTime: 'DD-MM-YYYY h:mm A', // 17-04-2022 12:00 AM
    date: 'DD-MM-YYYY', // 17-04-2022
  },
};

export function today(format) {
  return dayjs().startOf('day').format(format);
}

// ----------------------------------------------------------------------

export function fIsBetween(inputDate, startDate, endDate) {
  return dayjs(inputDate).isBetween(startDate, endDate, null, '[]');
}

export function fIsAfter(startDate, endDate) {
  return dayjs(startDate).isAfter(endDate);
}

export function fIsSame(startDate, endDate, units = 'year') {
  return dayjs(startDate).isSame(endDate, units);
}

export function fDateRangeShortLabel(startDate, endDate, initial) {
  const isValid = dayjs(startDate).isValid() && dayjs(endDate).isValid();
  const isAfter = fIsAfter(startDate, endDate);

  if (!isValid || isAfter) {
    return 'Invalid time value';
  }

  let label = `${fDate(startDate)} - ${fDate(endDate)}`;

  if (initial) {
    return label;
  }

  const isSameYear = fIsSame(startDate, endDate, 'year');
  const isSameMonth = fIsSame(startDate, endDate, 'month');
  const isSameDay = fIsSame(startDate, endDate, 'day');

  if (isSameYear && !isSameMonth) {
    label = `${fDate(startDate, 'DD MMM')} - ${fDate(endDate)}`;
  } else if (isSameYear && isSameMonth && !isSameDay) {
    label = `${fDate(startDate, 'DD')} - ${fDate(endDate)}`;
  } else if (isSameYear && isSameMonth && isSameDay) {
    label = `${fDate(endDate)}`;
  }

  return label;
}

export function fAdd({
  years = 0,
  months = 0,
  days = 0,
  hours = 0,
  minutes = 0,
  seconds = 0,
  milliseconds = 0,
}) {
  return dayjs()
    .add(
      dayjs.duration({
        years,
        months,
        days,
        hours,
        minutes,
        seconds,
        milliseconds,
      })
    )
    .toISOString();
}

export function fSub({
  years = 0,
  months = 0,
  days = 0,
  hours = 0,
  minutes = 0,
  seconds = 0,
  milliseconds = 0,
}) {
  return dayjs()
    .subtract(
      dayjs.duration({
        years,
        months,
        days,
        hours,
        minutes,
        seconds,
        milliseconds,
      })
    )
    .toISOString();
}
