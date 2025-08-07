import { FARES, CAPS } from './config.js';
import { isPeak, zoneKey, weekKey, dayKey } from './helpers.js';
export function computeTotalFare(journeysInput) {
    const journeys = journeysInput.map((j) => ({
        dateTime: new Date(j.dateTime),
        fromZone: j.fromZone,
        toZone: j.toZone,
    }));
    journeys.sort((a, b) => a.dateTime.getTime() - b.dateTime.getTime());
    let total = 0;
    const journeysByWeek = new Map();
    for (const journey of journeys) {
        const wk = weekKey(journey.dateTime);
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
            const key = zoneKey(j.fromZone, j.toZone);
            const capEntry = CAPS[key];
            if (!capEntry)
                throw new Error(`Missing capping rule for zone pair ${key}`);
            if (capEntry.weekly > maxWeeklyCap) {
                maxWeeklyCap = capEntry.weekly;
                weekCapKey = key;
            }
        }
        if (!weekCapKey)
            continue;
        const weeklyCap = CAPS[weekCapKey].weekly;
        let weeklySpent = 0;
        const journeysByDay = new Map();
        for (const j of weekJourneys) {
            const dk = dayKey(j.dateTime);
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
                const key = zoneKey(j.fromZone, j.toZone);
                const capEntry = CAPS[key];
                if (!capEntry)
                    throw new Error(`Missing capping rule for zone pair ${key}`);
                if (capEntry.daily > maxDailyCap) {
                    maxDailyCap = capEntry.daily;
                    dayCapKey = key;
                }
            }
            const dailyCap = CAPS[dayCapKey].daily;
            let dailySpent = 0;
            for (const j of dayJourneys) {
                const fareEntry = FARES[zoneKey(j.fromZone, j.toZone)];
                if (!fareEntry)
                    throw new Error(`Missing fare rule for zone pair ${zoneKey(j.fromZone, j.toZone)}`);
                const baseFare = isPeak(j.dateTime) ? fareEntry.peak : fareEntry.offPeak;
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
