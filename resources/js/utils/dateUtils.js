// resources/utils/dateUtils.js

import React from 'react';

/**
 * parseDate: Parse a string or Date into a valid Date object, or return null.
 *
 * @param {string|Date} dateInput - ISO string or Date object
 * @returns {Date|null} A valid Date instance or null if invalid
 */
export function parseDate(dateInput) {
    const date = dateInput instanceof Date ? dateInput : new Date(dateInput);
    if ( isNaN(date) ) {
        console.warn(`parseDate: invalid date "${ dateInput }"`);
        return null;
    }
    return date;
}

/**
 * padZero: Ensure a number is two digits by adding a leading zero if needed.
 *
 * @param {number} number - Number to pad
 * @returns {string} Two-digit string
 */
export function padZero(number) {
    return String(number).padStart(2, '0');
}

/**
 * getMonthAbbreviation: Return the three-letter month abbreviation for a Date.
 *
 * @param {Date} date - Valid Date object
 * @returns {string} Three-letter month (e.g., 'Apr')
 */
export function getMonthAbbreviation(date) {
    const monthNames = [
        'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
        'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
    ];
    return monthNames[date.getMonth()];
}

/**
 * formatShortDate: Format a date as "Apr 08".
 *
 * @param {string|Date} dateInput - ISO string or Date object
 * @returns {string} Formatted short date or empty string if invalid
 */
export function formatShortDate(dateInput) {
    const date = parseDate(dateInput);
    if ( !date ) return '';
    const month = getMonthAbbreviation(date);
    const day = padZero(date.getDate());
    return `${ month } ${ day }`;
}

/**
 * formatFullDate: Format a date as "April 08, 2025".
 *
 * @param {string|Date} dateInput - ISO string or Date object
 * @param {string} [locale='en-US'] - BCP 47 language tag
 * @returns {string} Formatted full date or empty string if invalid
 */
export function formatFullDate(dateInput, locale = 'en-US') {
    const date = parseDate(dateInput);
    if ( !date ) return '';
    return new Intl.DateTimeFormat(locale, {
        year : 'numeric',
        month: 'long',
        day  : '2-digit'
    }).format(date);
}

/**
 * formatCustom: Generic wrapper around Intl.DateTimeFormat.
 *
 * @param {string|Date} dateInput - ISO string or Date object
 * @param {Object} options - Intl.DateTimeFormat options
 * @param {string} [locale='en-US'] - BCP 47 language tag
 * @returns {string} Formatted date per options or empty string if invalid
 */
export function formatCustom(dateInput, options = {}, locale = 'en-US') {
    const date = parseDate(dateInput);
    if ( !date ) return '';
    return new Intl.DateTimeFormat(locale, options).format(date);
}

/**
 * FormattedDate: React component that renders any of the above formats.
 *
 * @param {Object} props
 * @param {string|Date} props.date - ISO string or Date object
 * @param {Function} [props.formatFn=formatShortDate] - formatting function to apply
 * @param {Object} [props.options] - options for formatCustom
 * @param {string} [props.locale] - locale for formatCustom
 * @param {...any} [rest] - additional <span> props
 */
export function FormattedDate({
                                  date,
                                  formatFn = formatShortDate,
                                  options,
                                  locale,
                                  ...rest
                              }) {
    const text =
              formatFn === formatCustom
                  ? formatFn(date, options, locale)
                  : formatFn(date);
    return text;
}

/**
 * Usage Examples:
 *
 * // 1. Short Date
 * // import { formatShortDate } from './utils/dateUtils';
 * // const short = formatShortDate('2025-04-08'); // 'Apr 08'
 *
 * // 2. Full Date
 * // import { formatFullDate } from './utils/dateUtils';
 * // const full = formatFullDate(new Date(), 'en-US'); // e.g. 'April 04, 2025'
 *
 * // 3. Custom Format
 * // import { formatCustom } from './utils/dateUtils';
 * // const custom = formatCustom('2025-04-08', { weekday: 'short', month: 'long', day: 'numeric' });
 * // // 'Tue, April 8'
 *
 * // 4. React Component
 * // import { FormattedDate } from './utils/dateUtils';
 * // <FormattedDate date="2025-04-08" />
 * // <FormattedDate date="2025-04-08" formatFn={formatFullDate} />
 * // <FormattedDate
 * //   date={new Date()}
 * //   formatFn={formatCustom}
 * //   options={{ hour: '2-digit', minute: '2-digit' }}
 * //   locale="en-US"
 * // />
 */
