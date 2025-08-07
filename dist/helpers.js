"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isPeak = isPeak;
exports.zoneKey = zoneKey;
exports.weekKey = weekKey;
exports.dayKey = dayKey;
const config_js_1 = require("./config.js");
const DAYS_IN_WEEK = 7;
const MONDAY_OFFSET = 6;
const MINUTES_PER_HOUR = 60;
const MONTH_OFFSET = 1;
const PAD_LENGTH = 2;
const PAD_CHAR = '0';
const MONDAY = 1;
const FRIDAY = 5;
function isPeak(date) {
    const dayOfWeek = date.getDay();
    const minutes = date.getHours() * MINUTES_PER_HOUR + date.getMinutes();
    const windows = (dayOfWeek >= MONDAY && dayOfWeek <= FRIDAY) ? config_js_1.PEAK_WINDOWS.weekday : config_js_1.PEAK_WINDOWS.weekend;
    return windows.some(([start, end]) => minutes >= start && minutes <= end);
}
function zoneKey(fromZone, toZone) {
    const min = Math.min(fromZone, toZone);
    const max = Math.max(fromZone, toZone);
    return `${min}-${max}`;
}
function weekKey(date) {
    const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    const day = d.getDay();
    const diffToMonday = (day + MONDAY_OFFSET) % DAYS_IN_WEEK;
    d.setDate(d.getDate() - diffToMonday);
    const y = d.getFullYear();
    const m = (d.getMonth() + MONTH_OFFSET).toString().padStart(PAD_LENGTH, PAD_CHAR);
    const dd = d.getDate().toString().padStart(PAD_LENGTH, PAD_CHAR);
    return `${y}-${m}-${dd}`;
}
function dayKey(date) {
    const y = date.getFullYear();
    const m = (date.getMonth() + MONTH_OFFSET).toString().padStart(PAD_LENGTH, PAD_CHAR);
    const d = date.getDate().toString().padStart(PAD_LENGTH, PAD_CHAR);
    return `${y}-${m}-${d}`;
}
