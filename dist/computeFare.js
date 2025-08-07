"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.computeTotalFare = computeTotalFare;
const config_js_1 = require("./config.js");
const helpers_js_1 = require("./helpers.js");
function computeTotalFare(journeysInput) {
    const journeys = journeysInput.map((j) => ({
        dateTime: new Date(j.dateTime),
        fromZone: j.fromZone,
        toZone: j.toZone,
    }));
    journeys.sort((a, b) => a.dateTime.getTime() - b.dateTime.getTime());
    let total = 0;
    const journeysByWeek = new Map();
    for (const journey of journeys) {
        const wk = (0, helpers_js_1.weekKey)(journey.dateTime);
        if (!journeysByWeek.has(wk))
            journeysByWeek.set(wk, []);
        journeysByWeek.get(wk).push(journey);
    }
    const sortedWeekKeys = Array.from(journeysByWeek.keys()).sort();
    for (const wkKey of sortedWeekKeys) {
        const weekJourneys = journeysByWeek.get(wkKey);
        let weekCapKey = '';
        let maxWeeklyCap = 0;
        for (const j of weekJourneys) {
            const key = (0, helpers_js_1.zoneKey)(j.fromZone, j.toZone);
            const capEntry = config_js_1.CAPS[key];
            if (!capEntry)
                throw new Error(`Missing capping rule for zone pair ${key}`);
            if (capEntry.weekly > maxWeeklyCap) {
                maxWeeklyCap = capEntry.weekly;
                weekCapKey = key;
            }
        }
        if (!weekCapKey)
            continue;
        const weeklyCap = config_js_1.CAPS[weekCapKey].weekly;
        let weeklySpent = 0;
        const journeysByDay = new Map();
        for (const j of weekJourneys) {
            const dk = (0, helpers_js_1.dayKey)(j.dateTime);
            if (!journeysByDay.has(dk))
                journeysByDay.set(dk, []);
            journeysByDay.get(dk).push(j);
        }
        const sortedDayKeys = Array.from(journeysByDay.keys()).sort();
        for (const dk of sortedDayKeys) {
            const dayJourneys = journeysByDay.get(dk);
            let dayCapKey = '';
            let maxDailyCap = 0;
            for (const j of dayJourneys) {
                const key = (0, helpers_js_1.zoneKey)(j.fromZone, j.toZone);
                const capEntry = config_js_1.CAPS[key];
                if (!capEntry)
                    throw new Error(`Missing capping rule for zone pair ${key}`);
                if (capEntry.daily > maxDailyCap) {
                    maxDailyCap = capEntry.daily;
                    dayCapKey = key;
                }
            }
            const dailyCap = config_js_1.CAPS[dayCapKey].daily;
            let dailySpent = 0;
            for (const j of dayJourneys) {
                const fareEntry = config_js_1.FARES[(0, helpers_js_1.zoneKey)(j.fromZone, j.toZone)];
                if (!fareEntry)
                    throw new Error(`Missing fare rule for zone pair ${(0, helpers_js_1.zoneKey)(j.fromZone, j.toZone)}`);
                const baseFare = (0, helpers_js_1.isPeak)(j.dateTime) ? fareEntry.peak : fareEntry.offPeak;
                const remainingDaily = dailyCap - dailySpent;
                const remainingWeekly = weeklyCap - weeklySpent;
                let charge = 0;
                if (remainingDaily > 0 && remainingWeekly > 0) {
                    charge = Math.min(baseFare, remainingDaily, remainingWeekly);
                }
                dailySpent += charge;
                weeklySpent += charge;
                total += charge;
            }
        }
    }
    return total;
}
