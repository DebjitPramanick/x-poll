import {
  format,
  formatDistanceToNow,
  formatDistance,
  formatISO,
  parseISO,
  isValid,
  isBefore,
  isAfter,
  isEqual,
  isWithinInterval,
  differenceInDays,
  differenceInHours,
  startOfDay,
  endOfDay,
} from 'date-fns';

/**
 * Convert a Date or ISO date string into a valid Date.
 */
export const toDate = (value: Date | string): Date => {
  return typeof value === 'string' ? parseISO(value) : value;
};

/**
 * Format a date using a specified format.
 */
export const formatDate = (
  value: Date | string,
  dateFormat = 'dd MMM yyyy',
): string => {
  const date = toDate(value);

  return isValid(date) ? format(date, dateFormat) : '';
};

/**
 * Format date and time.
 * Example: 17 Dec 2026, 10:30 AM
 */
export const formatDateTime = (value: Date | string): string => {
  return formatDate(value, 'dd MMM yyyy, hh:mm a');
};

/**
 * Format time only.
 * Example: 10:30 AM
 */
export const formatTime = (value: Date | string): string => {
  return formatDate(value, 'hh:mm a');
};

/**
 * Return relative time from now.
 * Example: 2 hours ago, in 3 days
 */
export const formatRelativeDate = (value: Date | string): string => {
  const date = toDate(value);

  return isValid(date) ? formatDistanceToNow(date, { addSuffix: true }) : '';
};

/**
 * Get the distance between two dates.
 */
export const getDateDifference = (
  start: Date | string,
  end: Date | string,
): string => {
  const startDate = toDate(start);
  const endDate = toDate(end);

  if (!isValid(startDate) || !isValid(endDate)) return '';

  return formatDistance(startDate, endDate);
};

/**
 * Get ISO date string.
 */
export const getISODate = (value: Date | string): string => {
  const date = toDate(value);

  return isValid(date) ? formatISO(date) : '';
};

/**
 * Check whether a date is before another date.
 */
export const isDateBefore = (
  date: Date | string,
  comparisonDate: Date | string,
): boolean => {
  return isBefore(toDate(date), toDate(comparisonDate));
};

/**
 * Check whether a date is after another date.
 */
export const isDateAfter = (
  date: Date | string,
  comparisonDate: Date | string,
): boolean => {
  return isAfter(toDate(date), toDate(comparisonDate));
};

/**
 * Check whether two dates are equal.
 */
export const areDatesEqual = (
  date: Date | string,
  comparisonDate: Date | string,
): boolean => {
  return isEqual(toDate(date), toDate(comparisonDate));
};

/**
 * Check whether a date falls within a date range.
 */
export const isDateWithinRange = (
  date: Date | string,
  start: Date | string,
  end: Date | string,
): boolean => {
  const targetDate = toDate(date);
  const startDate = toDate(start);
  const endDate = toDate(end);

  if (
    !isValid(targetDate) ||
    !isValid(startDate) ||
    !isValid(endDate) ||
    isAfter(startDate, endDate)
  ) {
    return false;
  }

  return isWithinInterval(targetDate, {
    start: startDate,
    end: endDate,
  });
};

/**
 * Get the number of days between two dates.
 */
export const getDaysDifference = (
  start: Date | string,
  end: Date | string,
): number => {
  return differenceInDays(toDate(end), toDate(start));
};

/**
 * Get the number of hours between two dates.
 */
export const getHoursDifference = (
  start: Date | string,
  end: Date | string,
): number => {
  return differenceInHours(toDate(end), toDate(start));
};

/**
 * Get the beginning of a day.
 */
export const getStartOfDay = (value: Date | string): Date => {
  return startOfDay(toDate(value));
};

/**
 * Get the end of a day.
 */
export const getEndOfDay = (value: Date | string): Date => {
  return endOfDay(toDate(value));
};

/**
 * Get now in ISO
 */
export const getNowISO = (): string => {
  return getISODate(new Date());
};
