// Calendar math for the Dawn Calendar (see README.md for the rules).
//
// Dates are civil "day numbers": whole days counted from 1970-01-01, so time
// zones only matter where an instant becomes a date: the equinox noon rule and
// the Moon's phases, both in East Africa Time.

export const MONTHS = [
  'Aspiration',
  'Bravery',
  'Curiosity',
  'Dignity',
  'Empathy',
  'Forgiveness',
  'Gratitude',
  'Honesty',
  'Insight',
  'Justice',
  'Kindness',
  'Love',
  'Mindfulness',
]

export const WEEKDAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

// Dawn Era: year 0 begins at the March equinox of 2028, a provisional stand-in for the arrival of
// artificial general intelligence (see Open questions). Earlier years are negative.
export const EPOCH_YEAR = 2028
// Human Era: the Gregorian year a Dawn year begins in, plus 10,000.
const HUMAN_ERA_OFFSET = 10_000

// Range the equinox algorithm and ΔT model below are trusted for.
export const MIN_YEAR = 1800
export const MAX_YEAR = 2300

export const DAY_MS = 86_400_000
const REFERENCE_OFFSET_HOURS = 3 // East Africa Time, UTC+3

// ---------------------------------------------------------------------------
// Day numbers

export function dayNumber(year, month, day) {
  // setUTCFullYear, unlike Date.UTC, doesn't read years 0 to 99 as 1900 to 1999.
  const date = new Date(0)
  date.setUTCFullYear(year, month - 1, day)
  return Math.floor(date.getTime() / DAY_MS)
}

export function fromDayNumber(n) {
  const d = new Date(n * DAY_MS)
  return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate() }
}

// 0 = Monday … 6 = Sunday. Day 0 (1970-01-01) was a Thursday.
export function weekday(n) {
  return (((n + 3) % 7) + 7) % 7
}

// ---------------------------------------------------------------------------
// The March equinox
//
// Jean Meeus, Astronomical Algorithms (2nd ed.), chapter 27: mean equinox plus
// 24 periodic terms, good to about a minute. ΔT (TT − UT) uses the Espenak and
// Meeus polynomials published with NASA's eclipse canon.

const PERIODIC_TERMS = [
  [485, 324.96, 1934.136],
  [203, 337.23, 32964.467],
  [199, 342.08, 20.186],
  [182, 27.85, 445267.112],
  [156, 73.14, 45036.886],
  [136, 171.52, 22518.443],
  [77, 222.54, 65928.934],
  [74, 296.72, 3034.906],
  [70, 243.58, 9037.513],
  [58, 119.81, 33718.147],
  [52, 297.17, 150.678],
  [50, 21.02, 2281.226],
  [45, 247.54, 29929.562],
  [44, 325.15, 31555.956],
  [29, 60.93, 4443.417],
  [18, 155.12, 67555.328],
  [17, 288.79, 4562.452],
  [16, 198.04, 62894.029],
  [14, 199.76, 31436.921],
  [12, 95.39, 14577.848],
  [12, 287.11, 31931.756],
  [12, 320.81, 34777.259],
  [9, 227.73, 1222.114],
  [8, 15.45, 16859.074],
]

const rad = (deg) => (deg * Math.PI) / 180

/** ΔT in seconds at decimal year `y`. */
function deltaT(y) {
  let t
  if (y < 1860) {
    t = y - 1800
    return (
      13.72 -
      0.332447 * t +
      0.0068612 * t ** 2 +
      0.0041116 * t ** 3 -
      0.00037436 * t ** 4 +
      0.0000121272 * t ** 5 -
      0.0000001699 * t ** 6 +
      0.000000000875 * t ** 7
    )
  }
  if (y < 1900) {
    t = y - 1860
    return 7.62 + 0.5737 * t - 0.251754 * t ** 2 + 0.01680668 * t ** 3 - 0.0004473624 * t ** 4 + t ** 5 / 233174
  }
  if (y < 1920) {
    t = y - 1900
    return -2.79 + 1.494119 * t - 0.0598939 * t ** 2 + 0.0061966 * t ** 3 - 0.000197 * t ** 4
  }
  if (y < 1941) {
    t = y - 1920
    return 21.2 + 0.84493 * t - 0.0761 * t ** 2 + 0.0020936 * t ** 3
  }
  if (y < 1961) {
    t = y - 1950
    return 29.07 + 0.407 * t - t ** 2 / 233 + t ** 3 / 2547
  }
  if (y < 1986) {
    t = y - 1975
    return 45.45 + 1.067 * t - t ** 2 / 260 - t ** 3 / 718
  }
  if (y < 2005) {
    t = y - 2000
    return 63.86 + 0.3345 * t - 0.060374 * t ** 2 + 0.0017275 * t ** 3 + 0.000651814 * t ** 4 + 0.00002373599 * t ** 5
  }
  if (y < 2050) {
    t = y - 2000
    return 62.92 + 0.32217 * t + 0.005589 * t ** 2
  }
  const u = (y - 1820) / 100
  if (y < 2150) return -20 + 32 * u ** 2 - 0.5628 * (2150 - y)
  return -20 + 32 * u ** 2
}

/** The instant of the March equinox in `year`, as a Date (UTC). */
export function marchEquinox(year) {
  const Y = (year - 2000) / 1000
  const jde0 = 2451623.80984 + 365242.37404 * Y + 0.05169 * Y ** 2 - 0.00411 * Y ** 3 - 0.00057 * Y ** 4
  const T = (jde0 - 2451545.0) / 36525
  const W = rad(35999.373 * T - 2.47)
  const dLambda = 1 + 0.0334 * Math.cos(W) + 0.0007 * Math.cos(2 * W)
  const S = PERIODIC_TERMS.reduce((sum, [A, B, C]) => sum + A * Math.cos(rad(B + C * T)), 0)
  const jde = jde0 + (0.00001 * S) / dLambda
  const jdUT = jde - deltaT(year + 0.2) / 86400 // the March equinox falls about a fifth into the year
  return new Date((jdUT - 2440587.5) * DAY_MS)
}

// ---------------------------------------------------------------------------
// The calendar

/** The equinox day: the date of the equinox in UTC+3, or the next date if it falls at or after noon. */
export function equinoxDay(year) {
  const local = marchEquinox(year).getTime() + REFERENCE_OFFSET_HOURS * 3_600_000
  const day = Math.floor(local / DAY_MS)
  const hour = (local - day * DAY_MS) / 3_600_000
  return hour < 12 ? day : day + 1
}

// Two models share the 13 four-week months and differ only in how they absorb the extra days:
// 'week' (continuous week) starts each year on the Monday nearest the equinox day and adds a leap week;
// 'equinox' (equinox aligned) starts each year on the equinox day and adds Year Day and Leap Day outside the week.
export const MODELS = ['week', 'equinox']

/** First day of the Dawn year that begins in Gregorian `year`. */
export function newYear(year, model = 'week') {
  const e = equinoxDay(year)
  if (model === 'equinox') return e
  const w = weekday(e)
  return w <= 3 ? e - w : e + (7 - w) // the Monday nearest the equinox day
}

export function yearLength(year, model = 'week') {
  return newYear(year + 1, model) - newYear(year, model)
}

/** Continuous-week years with a leap week (371 days); equinox-aligned years with a Leap Day (366 days). */
export function isLongYear(year, model = 'week') {
  return yearLength(year, model) > (model === 'equinox' ? 365 : 364)
}

export const dawnYear = (gregorianStartYear) => gregorianStartYear - EPOCH_YEAR

// The years the site covers: those whose New Year and next New Year both fall
// inside the trusted equinox range, so years beginning in 1800–2299.
export const FIRST_START_YEAR = MIN_YEAR
export const LAST_START_YEAR = MAX_YEAR - 1
// The same bounds as Dawn years.
export const FIRST_YEAR = dawnYear(FIRST_START_YEAR)
export const LAST_YEAR = dawnYear(LAST_START_YEAR)

/** Days in a month: 28, except the continuous-week model's Mindfulness, which is 35 in a leap-week year. */
export function monthLength(startYear, month, model = 'week') {
  return month === 13 && model === 'week' ? yearLength(startYear, 'week') - 12 * 28 : 28
}

/** First and last day numbers of the covered years. The two models start years on different days. */
export function dayRange(model = 'week') {
  return [newYear(FIRST_START_YEAR, model), newYear(LAST_START_YEAR + 1, model) - 1]
}

/**
 * Convert a day number to a Dawn date.
 *
 * `month` and `day` are null on the equinox-aligned model's Year Day and Leap Day, which belong
 * to no month and no week; `special` names them instead.
 */
export function toDawn(n, model = 'week') {
  const { year: gy } = fromDayNumber(n)
  const startYear = n >= newYear(gy, model) ? gy : gy - 1
  const index = n - newYear(startYear, model)
  const length = yearLength(startYear, model)
  const base = { startYear, year: dawnYear(startYear), dayOfYear: index + 1 }

  if (model === 'equinox' && index >= 364) {
    const special = length === 366 && index === 364 ? 'leap-day' : 'year-day'
    return { ...base, month: null, day: null, special, weekday: null }
  }

  const month = Math.min(13, Math.floor(index / 28) + 1)
  const day = index - (month - 1) * 28 + 1
  return { ...base, month, day, special: null, weekday: (day - 1) % 7 }
}

/**
 * Convert a Dawn date to a day number, or null if that date does not exist
 * that year (Mindfulness 29–35 outside leap-week years, Leap Day outside long years).
 * For the equinox-aligned model's extra days pass month 'leap-day' or 'year-day' and no day.
 */
export function fromDawn(year, month, day, model = 'week') {
  const startYear = year + EPOCH_YEAR
  const start = newYear(startYear, model)
  const length = yearLength(startYear, model)
  if (model === 'equinox' && (month === 'leap-day' || month === 'year-day')) {
    if (month === 'leap-day') return length === 366 ? start + 364 : null
    return start + length - 1
  }
  if (!Number.isInteger(month) || month < 1 || month > 13 || !Number.isInteger(day) || day < 1) return null
  if (day > monthLength(startYear, month, model)) return null
  return start + (month - 1) * 28 + day - 1
}

/** Short code: "C14" for Curiosity 14, "YD"/"LD" for Year Day and Leap Day. */
export function code(dawn) {
  if (dawn.special === 'year-day') return 'YD'
  if (dawn.special === 'leap-day') return 'LD'
  return MONTHS[dawn.month - 1][0] + dawn.day
}

/**
 * Ways to number a Dawn year: the Dawn Era counts from the epoch, and the Human Era adds 10,000 to
 * the Gregorian year the Dawn year begins in. (There is no Common Era option: a Dawn year spans two
 * Gregorian years, so no single Gregorian number names it.)
 */
export const ERAS = ['dawn', 'human']

/** A Dawn year (Dawn Era number) as its number in `era`: −2 is 12026 in the Human Era. */
export function eraYear(year, era = 'dawn') {
  if (era === 'human') return year + EPOCH_YEAR + HUMAN_ERA_OFFSET
  return year
}

/** The inverse of eraYear: a year number in `era` as a Dawn Era year. */
export function fromEraYear(n, era = 'dawn') {
  if (era === 'human') return n - EPOCH_YEAR - HUMAN_ERA_OFFSET
  return n
}

/**
 * A year as written in `era`. Dawn Era years are signed numbers with a true minus sign ("−19", "0",
 * "3"; spoken or written out, −19 is also 19 PD and 3 is 3 DE, see the FAQ). Human Era years carry
 * their label: "12026 HE".
 */
export function formatYear(year, era = 'dawn') {
  if (era === 'human') return `${eraYear(year, era)} HE`
  return year < 0 ? `−${-year}` : String(year)
}

/** "Year −2" or "12026 HE" */
export function yearName(year, era = 'dawn') {
  return era === 'dawn' ? `Year ${formatYear(year)}` : formatYear(year, era)
}

/** "Justice 7", "Year Day" or "Leap Day" */
export function dayName(dawn) {
  if (dawn.special === 'year-day') return 'Year Day'
  if (dawn.special === 'leap-day') return 'Leap Day'
  return `${MONTHS[dawn.month - 1]} ${dawn.day}`
}

/** "Justice 7, Year −2" or "Justice 7, 12026 HE" */
export function longName(dawn, era = 'dawn') {
  return `${dayName(dawn)}, ${yearName(dawn.year, era)}`
}

/** Mindfulness 29 to 35, the leap week of a continuous-week long year. */
export function isLeapWeek(dawn) {
  return dawn.month === 13 && dawn.day > 28
}

// ---------------------------------------------------------------------------
// The Moon
//
// Meeus, Astronomical Algorithms, chapter 49: the instants of new and full moon,
// good to a few seconds, then ΔT as for the equinox. Phases are dated in East
// Africa Time, the calendar's one reference time, so every reader sees the same
// date for each full moon.

const SYNODIC_MONTH = 29.530588861
// Table 49.A: coefficients for the new and full moon, then the arguments' multiples of
// E, M, M′, F and Ω (E's entry is its power).
const LUNAR_TERMS = [
  [-0.4072, -0.40614, 0, 0, 1, 0, 0],
  [0.17241, 0.17302, 1, 1, 0, 0, 0],
  [0.01608, 0.01614, 0, 0, 2, 0, 0],
  [0.01039, 0.01043, 0, 0, 0, 2, 0],
  [0.00739, 0.00734, 1, -1, 1, 0, 0],
  [-0.00514, -0.00515, 1, 1, 1, 0, 0],
  [0.00208, 0.00209, 2, 2, 0, 0, 0],
  [-0.00111, -0.00111, 0, 0, 1, -2, 0],
  [-0.00057, -0.00057, 0, 0, 1, 2, 0],
  [0.00056, 0.00056, 1, 1, 2, 0, 0],
  [-0.00042, -0.00042, 0, 0, 3, 0, 0],
  [0.00042, 0.00042, 1, 1, 0, 2, 0],
  [0.00038, 0.00038, 1, 1, 0, -2, 0],
  [-0.00024, -0.00024, 1, -1, 2, 0, 0],
  [-0.00017, -0.00017, 0, 0, 0, 0, 1],
  [-0.00007, -0.00007, 0, 2, 1, 0, 0],
  [0.00004, 0.00004, 0, 0, 2, -2, 0],
  [0.00004, 0.00004, 0, 3, 0, 0, 0],
  [0.00003, 0.00003, 0, 1, 1, -2, 0],
  [0.00003, 0.00003, 0, 0, 2, 2, 0],
  [-0.00003, -0.00003, 0, 1, 1, 2, 0],
  [0.00003, 0.00003, 0, -1, 1, 2, 0],
  [-0.00002, -0.00002, 0, -1, 1, -2, 0],
  [-0.00002, -0.00002, 0, 1, 3, 0, 0],
  [0.00002, 0.00002, 0, 0, 4, 0, 0],
]
// Planetary arguments A1 to A14: [coefficient × 10⁶, A at k = 0, degrees per lunation].
const PLANETARY_TERMS = [
  [325, 299.77, 0.107408],
  [165, 251.88, 0.016321],
  [164, 251.83, 26.651886],
  [126, 349.42, 36.412478],
  [110, 84.66, 18.206239],
  [62, 141.74, 53.303771],
  [60, 207.14, 2.453732],
  [56, 154.84, 7.30686],
  [47, 34.52, 27.261239],
  [42, 207.19, 0.121824],
  [40, 291.34, 1.844379],
  [37, 161.72, 24.198154],
  [35, 239.56, 25.513099],
  [23, 331.55, 3.592518],
]

/**
 * The instant of lunar phase `k`, as a fractional day number (UTC). Whole `k` is a new moon and
 * `k + 0.5` a full moon, counted in lunations from the new moon of January 6, 2000.
 */
function lunarPhase(k) {
  const T = k / 1236.85
  const mean =
    2451550.09766 + SYNODIC_MONTH * k + 0.00015437 * T ** 2 - 0.00000015 * T ** 3 + 0.00000000073 * T ** 4
  const E = 1 - 0.002516 * T - 0.0000074 * T ** 2
  const M = rad(2.5534 + 29.1053567 * k - 0.0000014 * T ** 2 - 0.00000011 * T ** 3)
  const Mp = rad(201.5643 + 385.81693528 * k + 0.0107582 * T ** 2 + 0.00001238 * T ** 3 - 0.000000058 * T ** 4)
  const F = rad(160.7108 + 390.67050284 * k - 0.0016118 * T ** 2 - 0.00000227 * T ** 3 + 0.000000011 * T ** 4)
  const Om = rad(124.7746 - 1.56375588 * k + 0.0020672 * T ** 2 + 0.00000215 * T ** 3)
  const full = k % 1 !== 0
  const lunar = LUNAR_TERMS.reduce(
    (sum, [nc, fc, e, m, mp, f, om]) => sum + (full ? fc : nc) * E ** e * Math.sin(m * M + mp * Mp + f * F + om * Om),
    0,
  )
  const planetary = PLANETARY_TERMS.reduce(
    (sum, [c, a, rate], i) => sum + c * 1e-6 * Math.sin(rad(a + rate * k - (i === 0 ? 0.009173 * T ** 2 : 0))),
    0,
  )
  const jde = mean + lunar + planetary
  return jde - deltaT(2000 + k / 12.3685) / 86400 - 2440587.5
}

/** Lunar phase k as a day number in East Africa Time, fractional. */
const lunarPhaseEAT = (k) => lunarPhase(k) + REFERENCE_OFFSET_HOURS / 24

/** The new moon (whole k) at or before the start of day `n`, East Africa Time. */
function newMoonBefore(n) {
  let k = Math.floor((n - (2451550.1 - 2440587.5)) / SYNODIC_MONTH)
  while (lunarPhaseEAT(k) > n) k--
  while (lunarPhaseEAT(k + 1) <= n) k++
  return k
}

/**
 * New and full moons on days `first` to `last`, in order: { kind: 'new' | 'full', day, time },
 * where `day` is the date in East Africa Time and `time` the instant as a Date.
 */
export function moonPhases(first, last) {
  const phases = []
  for (let k = newMoonBefore(first); ; k += 0.5) {
    const t = lunarPhaseEAT(k)
    const day = Math.floor(t)
    if (day > last) return phases
    if (day >= first) {
      phases.push({ kind: k % 1 ? 'full' : 'new', day, time: new Date((t - REFERENCE_OFFSET_HOURS / 24) * DAY_MS) })
    }
  }
}

/**
 * How far through its cycle the Moon is at noon East Africa Time on day `n`: 0 at new moon, 0.5 at
 * full, approaching 1 at the next new moon. Each half is spread evenly between its two phases,
 * which is close enough to draw the Moon's shape.
 */
export function moonAge(n) {
  const t = n + 0.5
  const k = newMoonBefore(t)
  const [start, full, end] = [k, k + 0.5, k + 1].map(lunarPhaseEAT)
  return t < full ? (0.5 * (t - start)) / (full - start) : 0.5 + (0.5 * (t - full)) / (end - full)
}
