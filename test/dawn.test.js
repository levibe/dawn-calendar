import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  MIN_YEAR,
  MAX_YEAR,
  EPOCH_YEAR,
  marchEquinox,
  equinoxDay,
  newYear,
  isLongYear,
  toDawn,
  fromDawn,
  dayNumber,
  weekday,
  code,
  longName,
  dayName,
  isLeapWeek,
  monthLength,
  formatYear,
  yearName,
  eraYear,
  fromEraYear,
  MODELS,
  ERAS,
  FIRST_START_YEAR,
  LAST_START_YEAR,
  FIRST_YEAR,
  LAST_YEAR,
  dayRange,
} from '../js/dawn.js'

/** The first Gregorian year from `from` on that satisfies `pred`. */
const firstYear = (from, pred) => {
  for (let y = from; ; y++) if (pred(y)) return y
}

// March equinox times (UT, to the minute) from the US Naval Observatory,
// https://aa.usno.navy.mil/api/seasons?year=YYYY
const USNO = {
  1860: '1860-03-20T09:04Z',
  1926: '1926-03-21T09:01Z',
  1959: '1959-03-21T08:54Z',
  1990: '1990-03-20T21:19Z',
  2025: '2025-03-20T09:01Z',
  2026: '2026-03-20T14:46Z',
  2058: '2058-03-20T09:05Z',
}

test('equinox matches USNO to within 90 seconds', () => {
  for (const [year, iso] of Object.entries(USNO)) {
    const diff = Math.abs(marchEquinox(Number(year)).getTime() - Date.parse(iso))
    assert.ok(diff < 90_000, `${year} off by ${diff / 1000}s`)
  }
})

test('noon rule in East Africa Time picks the right equinox day', () => {
  assert.equal(equinoxDay(1959), dayNumber(1959, 3, 21)) // 11:54 EAT, before noon
  assert.equal(equinoxDay(2025), dayNumber(2025, 3, 21)) // 12:01 EAT, after noon
  assert.equal(equinoxDay(2026), dayNumber(2026, 3, 21)) // 17:46 EAT
})

test('6 December 2026 is Justice 7, Year −2, a Sunday', () => {
  const d = toDawn(dayNumber(2026, 12, 6))
  assert.equal(code(d), 'J7')
  assert.equal(longName(d), 'Justice 7, Year −2')
  assert.equal(d.year, -2)
  assert.equal(d.weekday, 6)
  assert.equal(weekday(dayNumber(2026, 12, 6)), 6)
})

test('continuous-week New Year is a Monday within 3 days of the equinox day', () => {
  for (let y = MIN_YEAR; y <= MAX_YEAR; y++) {
    const ny = newYear(y)
    assert.equal(weekday(ny), 0)
    assert.ok(Math.abs(ny - equinoxDay(y)) <= 3, `${y}`)
  }
})

test('about 71 leap weeks per 400 years', () => {
  let count = 0
  for (let y = 1800; y < 2200; y++) if (isLongYear(y)) count++
  assert.equal(count, 71)
})

test('the leap week is Mindfulness 29 to 35, at the end of a long year', () => {
  assert.ok(isLongYear(2024))
  assert.equal(monthLength(2024, 13), 35)
  assert.equal(monthLength(2025, 13), 28)
  assert.equal(monthLength(2024, 13, 'equinox'), 28)
  const last = toDawn(newYear(2025) - 1)
  assert.equal(last.year, toDawn(newYear(2024)).year)
  assert.deepEqual([last.month, last.day], [13, 35])
  const first = toDawn(newYear(2025) - 7)
  assert.deepEqual([first.month, first.day], [13, 29])
  assert.ok(isLeapWeek(first))
  assert.ok(!isLeapWeek(toDawn(newYear(2025) - 8)))
  assert.equal(fromDawn(toDawn(newYear(2025)).year, 13, 29), null)
})

test('continuous-week weekdays match the Gregorian week', () => {
  for (let n = dayNumber(1900, 1, 1); n < dayNumber(2100, 1, 1); n++) {
    assert.equal(toDawn(n).weekday, weekday(n))
  }
})

test('every day round-trips in both models', () => {
  for (const model of MODELS) {
    for (let n = dayNumber(MIN_YEAR + 1, 1, 1); n < dayNumber(MAX_YEAR, 1, 1); n++) {
      const d = toDawn(n, model)
      assert.equal(fromDawn(d.year, d.special ?? d.month, d.day, model), n)
    }
  }
})

test('the equinox-aligned year ends with Leap Day (long years) then Year Day', () => {
  const longYear = firstYear(2030, (y) => isLongYear(y, 'equinox'))
  const end = newYear(longYear + 1, 'equinox')
  assert.equal(toDawn(end - 1, 'equinox').special, 'year-day')
  assert.equal(toDawn(end - 2, 'equinox').special, 'leap-day')
  assert.equal(dayName(toDawn(end - 1, 'equinox')), 'Year Day')
  assert.equal(dayName(toDawn(end - 2, 'equinox')), 'Leap Day')
  assert.equal(toDawn(end - 3, 'equinox').month, 13)
  assert.equal(toDawn(end - 3, 'equinox').day, 28)
})

test('dates that do not exist return null', () => {
  const short = firstYear(2026, (y) => !isLongYear(y))
  assert.equal(fromDawn(short - EPOCH_YEAR, 13, 29), null)
  assert.equal(fromDawn(-19, 3, 29), null)
  assert.equal(fromDawn(-19, 0, 1), null)
  const shortP2 = firstYear(2026, (y) => !isLongYear(y, 'equinox'))
  assert.equal(fromDawn(shortP2 - EPOCH_YEAR, 'leap-day', null, 'equinox'), null)
})

test('years display as signed numbers with a true minus sign', () => {
  assert.equal(formatYear(-19), '−19')
  assert.equal(formatYear(0), '0')
  assert.equal(formatYear(3), '3')
  assert.equal(toDawn(dayNumber(2028, 6, 1)).year, 0)
})

test('Human Era years count from the Gregorian year a Dawn year begins in, plus 10,000', () => {
  assert.equal(eraYear(-2, 'human'), 12026)
  assert.equal(formatYear(-2, 'human'), '12026 HE')
  assert.equal(yearName(-2, 'human'), '12026 HE')
  assert.equal(yearName(-2), 'Year −2')
  for (const era of ERAS) assert.equal(fromEraYear(eraYear(-2, era), era), -2)
})

test('both converters cover the same years, edge to edge', () => {
  for (const model of MODELS) {
    const [first, last] = dayRange(model)
    const a = toDawn(first, model)
    const z = toDawn(last, model)
    assert.equal(a.startYear, FIRST_START_YEAR)
    assert.equal(a.dayOfYear, 1)
    assert.equal(z.startYear, LAST_START_YEAR)
    assert.deepEqual([a.year, z.year], [FIRST_YEAR, LAST_YEAR])
    assert.equal(fromDawn(a.year, 1, 1, model), first)
    assert.equal(toDawn(first - 1, model).startYear, FIRST_START_YEAR - 1)
    assert.equal(toDawn(last + 1, model).startYear, LAST_START_YEAR + 1)
  }
})
