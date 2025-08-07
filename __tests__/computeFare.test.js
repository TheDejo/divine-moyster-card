const { computeTotalFare } = require('../dist/computeFare.js');

function ts(dayName, time) {
  const base = new Date('2025-07-07T00:00:00');
  const dayOffsets = {
    Monday: 0,
    Tuesday: 1,
    Wednesday: 2,
    Thursday: 3,
    Friday: 4,
    Saturday: 5,
    Sunday: 6,
  };
  const date = new Date(base);
  date.setDate(base.getDate() + dayOffsets[dayName]);
  const [hh, mm] = time.split(':');
  date.setHours(parseInt(hh, 10), parseInt(mm, 10), 0, 0);
  return date.toISOString();
}

describe('computeTotalFare', () => {
  test('single off‑peak journey within zone 1 costs 25', () => {
    const journeys = [
      { dateTime: ts('Monday', '12:00'), fromZone: 1, toZone: 1 },
    ];
    expect(computeTotalFare(journeys)).toBe(25);
  });

  test('single peak journey within zone 1 costs 30', () => {
    const journeys = [
      { dateTime: ts('Monday', '08:00'), fromZone: 1, toZone: 1 },
    ];
    expect(computeTotalFare(journeys)).toBe(30);
  });

  test('zone 1–2 off‑peak journey costs 30', () => {
    const journeys = [
      { dateTime: ts('Wednesday', '11:00'), fromZone: 1, toZone: 2 },
    ];
    expect(computeTotalFare(journeys)).toBe(30);
  });

  test('daily cap is enforced for zone 1–2 journeys', () => {
    const journeys = [
      { dateTime: ts('Thursday', '09:00'), fromZone: 1, toZone: 2 },
      { dateTime: ts('Thursday', '12:00'), fromZone: 1, toZone: 2 },
      { dateTime: ts('Thursday', '14:00'), fromZone: 1, toZone: 2 },
      { dateTime: ts('Thursday', '16:00'), fromZone: 1, toZone: 2 },
      { dateTime: ts('Thursday', '18:00'), fromZone: 1, toZone: 2 },
    ];
    expect(computeTotalFare(journeys)).toBe(120);
  });

  test('weekly cap is enforced across multiple days', () => {
    const journeys = [];
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    for (const day of days) {
      for (let i = 0; i < 4; i++) {
        journeys.push({ dateTime: ts(day, `${9 + i}:00`), fromZone: 1, toZone: 2 });
      }
    }
    expect(computeTotalFare(journeys)).toBe(600);
  });

  test('zone 2-2 peak journey costs 25', () => {
    const journeys = [
      { dateTime: ts('Monday', '08:30'), fromZone: 2, toZone: 2 },
    ];
    expect(computeTotalFare(journeys)).toBe(25);
  });

  test('zone 2-2 off-peak journey costs 20', () => {
    const journeys = [
      { dateTime: ts('Monday', '14:00'), fromZone: 2, toZone: 2 },
    ];
    expect(computeTotalFare(journeys)).toBe(20);
  });

  test('zone 2-1 peak journey costs 35', () => {
    const journeys = [
      { dateTime: ts('Monday', '09:00'), fromZone: 2, toZone: 1 },
    ];
    expect(computeTotalFare(journeys)).toBe(35);
  });

  test('zone 2-1 off-peak journey costs 30', () => {
    const journeys = [
      { dateTime: ts('Monday', '15:00'), fromZone: 2, toZone: 1 },
    ];
    expect(computeTotalFare(journeys)).toBe(30);
  });

  test('weekend peak journey costs peak fare', () => {
    const journeys = [
      { dateTime: ts('Saturday', '10:00'), fromZone: 1, toZone: 2 },
    ];
    expect(computeTotalFare(journeys)).toBe(35);
  });

  test('weekend off-peak journey costs off-peak fare', () => {
    const journeys = [
      { dateTime: ts('Saturday', '14:00'), fromZone: 1, toZone: 2 },
    ];
    expect(computeTotalFare(journeys)).toBe(30);
  });

  test('sunday evening peak journey costs peak fare', () => {
    const journeys = [
      { dateTime: ts('Sunday', '19:00'), fromZone: 1, toZone: 1 },
    ];
    expect(computeTotalFare(journeys)).toBe(30);
  });

  test('multiple journeys in same day with mixed zones', () => {
    const journeys = [
      { dateTime: ts('Monday', '08:00'), fromZone: 1, toZone: 1 },
      { dateTime: ts('Monday', '12:00'), fromZone: 1, toZone: 2 },
      { dateTime: ts('Monday', '18:00'), fromZone: 2, toZone: 1 },
    ];
    expect(computeTotalFare(journeys)).toBe(95);
  });

  test('daily cap for zone 1-1 journeys', () => {
    const journeys = [];
    for (let i = 0; i < 5; i++) {
      journeys.push({ dateTime: ts('Monday', `${8 + i}:00`), fromZone: 1, toZone: 1 });
    }
    expect(computeTotalFare(journeys)).toBe(100);
  });

  test('daily cap for zone 2-2 journeys', () => {
    const journeys = [];
    for (let i = 0; i < 5; i++) {
      journeys.push({ dateTime: ts('Tuesday', `${9 + i}:00`), fromZone: 2, toZone: 2 });
    }
    expect(computeTotalFare(journeys)).toBe(80);
  });

  test('weekly cap with mixed zone journeys', () => {
    const journeys = [];
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
    for (const day of days) {
      journeys.push({ dateTime: ts(day, '08:00'), fromZone: 1, toZone: 2 });
      journeys.push({ dateTime: ts(day, '12:00'), fromZone: 2, toZone: 1 });
      journeys.push({ dateTime: ts(day, '18:00'), fromZone: 1, toZone: 1 });
    }
    expect(computeTotalFare(journeys)).toBe(475);
  });

  test('journeys spanning multiple weeks', () => {
    const journeys = [];
    for (let week = 0; week < 2; week++) {
      const baseDate = new Date('2025-07-07T00:00:00');
      baseDate.setDate(baseDate.getDate() + (week * 7));
      for (let day = 0; day < 5; day++) {
        const journeyDate = new Date(baseDate);
        journeyDate.setDate(baseDate.getDate() + day);
        journeys.push({
          dateTime: new Date(journeyDate.getFullYear(), journeyDate.getMonth(), journeyDate.getDate(), 9, 0).toISOString(),
          fromZone: 1,
          toZone: 2
        });
      }
    }
    expect(computeTotalFare(journeys)).toBe(350);
  });

  test('empty journey array returns 0', () => {
    const journeys = [];
    expect(computeTotalFare(journeys)).toBe(0);
  });

  test('single journey at exact peak boundary', () => {
    const journeys = [
      { dateTime: ts('Monday', '07:00'), fromZone: 1, toZone: 1 },
    ];
    expect(computeTotalFare(journeys)).toBe(30);
  });

  test('single journey at exact off-peak boundary', () => {
    const journeys = [
      { dateTime: ts('Monday', '10:31'), fromZone: 1, toZone: 1 },
    ];
    expect(computeTotalFare(journeys)).toBe(25);
  });

  test('weekend peak window boundary', () => {
    const journeys = [
      { dateTime: ts('Saturday', '09:00'), fromZone: 1, toZone: 2 },
    ];
    expect(computeTotalFare(journeys)).toBe(35);
  });

  test('weekend off-peak window boundary', () => {
    const journeys = [
      { dateTime: ts('Saturday', '11:01'), fromZone: 1, toZone: 2 },
    ];
    expect(computeTotalFare(journeys)).toBe(30);
  });

  test('late night journey costs off-peak fare', () => {
    const journeys = [
      { dateTime: ts('Monday', '23:30'), fromZone: 1, toZone: 2 },
    ];
    expect(computeTotalFare(journeys)).toBe(30);
  });

  test('early morning journey before peak costs off-peak fare', () => {
    const journeys = [
      { dateTime: ts('Monday', '06:30'), fromZone: 1, toZone: 2 },
    ];
    expect(computeTotalFare(journeys)).toBe(30);
  });

  test('complex scenario with daily and weekly caps', () => {
    const journeys = [
      { dateTime: ts('Monday', '08:00'), fromZone: 1, toZone: 2 },
      { dateTime: ts('Monday', '09:00'), fromZone: 1, toZone: 2 },
      { dateTime: ts('Monday', '10:00'), fromZone: 1, toZone: 2 },
      { dateTime: ts('Monday', '11:00'), fromZone: 1, toZone: 2 },
      { dateTime: ts('Monday', '12:00'), fromZone: 1, toZone: 2 },
      { dateTime: ts('Tuesday', '08:00'), fromZone: 1, toZone: 2 },
      { dateTime: ts('Tuesday', '09:00'), fromZone: 1, toZone: 2 },
      { dateTime: ts('Tuesday', '10:00'), fromZone: 1, toZone: 2 },
      { dateTime: ts('Tuesday', '11:00'), fromZone: 1, toZone: 2 },
      { dateTime: ts('Tuesday', '12:00'), fromZone: 1, toZone: 2 },
      { dateTime: ts('Wednesday', '08:00'), fromZone: 1, toZone: 2 },
      { dateTime: ts('Wednesday', '09:00'), fromZone: 1, toZone: 2 },
      { dateTime: ts('Wednesday', '10:00'), fromZone: 1, toZone: 2 },
      { dateTime: ts('Wednesday', '11:00'), fromZone: 1, toZone: 2 },
      { dateTime: ts('Wednesday', '12:00'), fromZone: 1, toZone: 2 },
      { dateTime: ts('Thursday', '08:00'), fromZone: 1, toZone: 2 },
      { dateTime: ts('Thursday', '09:00'), fromZone: 1, toZone: 2 },
      { dateTime: ts('Thursday', '10:00'), fromZone: 1, toZone: 2 },
      { dateTime: ts('Thursday', '11:00'), fromZone: 1, toZone: 2 },
      { dateTime: ts('Thursday', '12:00'), fromZone: 1, toZone: 2 },
      { dateTime: ts('Friday', '08:00'), fromZone: 1, toZone: 2 },
      { dateTime: ts('Friday', '09:00'), fromZone: 1, toZone: 2 },
      { dateTime: ts('Friday', '10:00'), fromZone: 1, toZone: 2 },
      { dateTime: ts('Friday', '11:00'), fromZone: 1, toZone: 2 },
      { dateTime: ts('Friday', '12:00'), fromZone: 1, toZone: 2 },
      { dateTime: ts('Saturday', '08:00'), fromZone: 1, toZone: 2 },
      { dateTime: ts('Saturday', '09:00'), fromZone: 1, toZone: 2 },
      { dateTime: ts('Saturday', '10:00'), fromZone: 1, toZone: 2 },
      { dateTime: ts('Saturday', '11:00'), fromZone: 1, toZone: 2 },
      { dateTime: ts('Saturday', '12:00'), fromZone: 1, toZone: 2 },
    ];
    expect(computeTotalFare(journeys)).toBe(600);
  });

  test('mixed peak and off-peak journeys in same day', () => {
    const journeys = [
      { dateTime: ts('Monday', '07:30'), fromZone: 1, toZone: 2 },
      { dateTime: ts('Monday', '12:00'), fromZone: 1, toZone: 2 },
      { dateTime: ts('Monday', '18:30'), fromZone: 1, toZone: 2 },
    ];
    expect(computeTotalFare(journeys)).toBe(100);
  });

  test('journeys in chronological order are processed correctly', () => {
    const journeys = [
      { dateTime: ts('Monday', '18:00'), fromZone: 1, toZone: 2 },
      { dateTime: ts('Monday', '08:00'), fromZone: 1, toZone: 2 },
      { dateTime: ts('Monday', '12:00'), fromZone: 1, toZone: 2 },
    ];
    expect(computeTotalFare(journeys)).toBe(100);
  });

  test('single journey at midnight', () => {
    const journeys = [
      { dateTime: ts('Monday', '00:00'), fromZone: 1, toZone: 2 },
    ];
    expect(computeTotalFare(journeys)).toBe(30);
  });

  test('single journey at 23:59', () => {
    const journeys = [
      { dateTime: ts('Monday', '23:59'), fromZone: 1, toZone: 2 },
    ];
    expect(computeTotalFare(journeys)).toBe(30);
  });

  test('multiple journeys at exact same time', () => {
    const journeys = [
      { dateTime: ts('Monday', '09:00'), fromZone: 1, toZone: 2 },
      { dateTime: ts('Monday', '09:00'), fromZone: 2, toZone: 1 },
    ];
    expect(computeTotalFare(journeys)).toBe(70);
  });

  test('journeys across week boundary', () => {
    const journeys = [
      { dateTime: ts('Sunday', '20:00'), fromZone: 1, toZone: 2 },
      { dateTime: ts('Monday', '08:00'), fromZone: 1, toZone: 2 },
    ];
    expect(computeTotalFare(journeys)).toBe(70);
  });

  test('all zone combinations tested', () => {
    const journeys = [
      { dateTime: ts('Monday', '08:00'), fromZone: 1, toZone: 1 },
      { dateTime: ts('Monday', '12:00'), fromZone: 1, toZone: 2 },
      { dateTime: ts('Monday', '16:00'), fromZone: 2, toZone: 1 },
      { dateTime: ts('Monday', '20:00'), fromZone: 2, toZone: 2 },
    ];
    expect(computeTotalFare(journeys)).toBe(115);
  });

  test('peak hours edge cases', () => {
    const journeys = [
      { dateTime: ts('Monday', '07:00'), fromZone: 1, toZone: 2 },
      { dateTime: ts('Monday', '10:30'), fromZone: 1, toZone: 2 },
      { dateTime: ts('Monday', '17:00'), fromZone: 1, toZone: 2 },
      { dateTime: ts('Monday', '20:00'), fromZone: 1, toZone: 2 },
    ];
    expect(computeTotalFare(journeys)).toBe(120);
  });

  test('weekend peak hours edge cases', () => {
    const journeys = [
      { dateTime: ts('Saturday', '09:00'), fromZone: 1, toZone: 2 },
      { dateTime: ts('Saturday', '11:00'), fromZone: 1, toZone: 2 },
      { dateTime: ts('Saturday', '18:00'), fromZone: 1, toZone: 2 },
      { dateTime: ts('Saturday', '22:00'), fromZone: 1, toZone: 2 },
    ];
    expect(computeTotalFare(journeys)).toBe(120);
  });
});