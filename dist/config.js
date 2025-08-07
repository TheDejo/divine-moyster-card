"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PEAK_WINDOWS = exports.CAPS = exports.FARES = void 0;
const MINUTES_PER_HOUR = 60;
const THIRTY_MINUTES = 30;
const PEAK_START_MORNING = 7 * MINUTES_PER_HOUR;
const PEAK_END_MORNING = 10 * MINUTES_PER_HOUR + THIRTY_MINUTES;
const PEAK_START_EVENING = 17 * MINUTES_PER_HOUR;
const PEAK_END_EVENING = 20 * MINUTES_PER_HOUR;
const WEEKEND_PEAK_START_MORNING = 9 * MINUTES_PER_HOUR;
const WEEKEND_PEAK_END_MORNING = 11 * MINUTES_PER_HOUR;
const WEEKEND_PEAK_START_EVENING = 18 * MINUTES_PER_HOUR;
const WEEKEND_PEAK_END_EVENING = 22 * MINUTES_PER_HOUR;
exports.FARES = {
    '1-1': { peak: 30, offPeak: 25 },
    '2-2': { peak: 25, offPeak: 20 },
    '1-2': { peak: 35, offPeak: 30 },
};
exports.CAPS = {
    '1-1': { daily: 100, weekly: 500 },
    '2-2': { daily: 80, weekly: 400 },
    '1-2': { daily: 120, weekly: 600 },
};
exports.PEAK_WINDOWS = {
    weekday: [
        [PEAK_START_MORNING, PEAK_END_MORNING],
        [PEAK_START_EVENING, PEAK_END_EVENING],
    ],
    weekend: [
        [WEEKEND_PEAK_START_MORNING, WEEKEND_PEAK_END_MORNING],
        [WEEKEND_PEAK_START_EVENING, WEEKEND_PEAK_END_EVENING],
    ],
};
