import {
  MONTHS,
  WEEKDAYS,
  DAY_MS,
  FIRST_START_YEAR,
  LAST_START_YEAR,
  FIRST_YEAR,
  LAST_YEAR,
  dawnYear,
  dayRange,
  dayNumber,
  fromDayNumber,
  weekday,
  equinoxDay,
  newYear,
  yearLength,
  isLongYear,
  monthLength,
  toDawn,
  fromDawn,
  code,
  dayName,
  longName,
  isLeapWeek,
  formatYear,
  yearName,
  eraYear,
  fromEraYear,
  moonPhases,
  moonAge,
} from './dawn.js'

const $ = (id) => document.getElementById(id)

// Day numbers are UTC midnights, so format them in UTC in the reader's locale,
// always in the Gregorian calendar, even where the locale defaults to another one.
const formatters = {
  long: new Intl.DateTimeFormat(undefined, { timeZone: 'UTC', calendar: 'gregory', dateStyle: 'full' }),
  medium: new Intl.DateTimeFormat(undefined, { timeZone: 'UTC', calendar: 'gregory', dateStyle: 'medium' }),
  dayMonth: new Intl.DateTimeFormat(undefined, { timeZone: 'UTC', calendar: 'gregory', day: 'numeric', month: 'short' }),
  monthShort: new Intl.DateTimeFormat(undefined, { timeZone: 'UTC', calendar: 'gregory', month: 'short' }),
  weekdayMonthDay: new Intl.DateTimeFormat(undefined, { timeZone: 'UTC', calendar: 'gregory', weekday: 'long', month: 'long', day: 'numeric' }),
  monthDay: new Intl.DateTimeFormat(undefined, { timeZone: 'UTC', calendar: 'gregory', month: 'long', day: 'numeric' }),
  monthYear: new Intl.DateTimeFormat(undefined, { timeZone: 'UTC', calendar: 'gregory', month: 'long', year: 'numeric' }),
}
const fmt = (style, n) => formatters[style].format(new Date(n * DAY_MS))
const isoDate = (n) => new Date(n * DAY_MS).toISOString().slice(0, 10)

const localToday = () => {
  const now = new Date()
  return dayNumber(now.getFullYear(), now.getMonth() + 1, now.getDate())
}
let TODAY = localToday()

// Browsers can restore checked radios on reload, so start from whatever is checked.
const checked = (name) => document.querySelector(`input[name="${name}"]:checked`).value

const state = {
  model: checked('model'), // 'week' (continuous week) or 'equinox' (equinox aligned)
  era: checked('era'), // how years are numbered: 'dawn' or 'human'
  today: null, // TODAY as a Dawn date in the current model, set by renderAll
  gridYear: null,
  moonYear: null,
  moonShow: checked('moon-show'), // the Moon by 'dawn' or 'greg' months
  convertDay: TODAY,
  show: checked('show'),
  convertTouched: false, // once the reader uses the converter, it stops following today
}

const showError = (out, message) => {
  out.innerHTML = `<span class="out-error">${message}</span>`
}

/** Marks `input` invalid and points it at the error in `out`; with no `out`, clears both. */
function flagField(input, out = null) {
  if (out) {
    input.setAttribute('aria-invalid', 'true')
    input.setAttribute('aria-describedby', out.id)
  } else {
    input.removeAttribute('aria-invalid')
    input.removeAttribute('aria-describedby')
  }
}

// The outputs stay quiet, since one form's input rewrites both converter outputs and a model change
// rewrites all three. Each form reads out only its own result through this one status region, once
// typing pauses, so a half-typed year like "-" isn't read out as an error. The year arrows read out
// their own section's new year here too, so a model or era change doesn't read both. Emptying the region first
// lets a repeated message be read again.
let announceTimer
const announce = (el) => {
  const text = el.innerText
  $('announcer').textContent = ''
  clearTimeout(announceTimer)
  announceTimer = setTimeout(() => {
    $('announcer').textContent = text
  }, 500)
}

/** Drops a pending announcement, for when the result it describes has just been redrawn. */
const cancelAnnouncement = () => {
  clearTimeout(announceTimer)
  $('announcer').textContent = ''
}

const CONVERTER_FIELDS = ['greg-input', 'dawn-month', 'dawn-day', 'dawn-year']

// Text for screen readers only. The visible spans beside it are aria-hidden, and some screen readers
// skip an aria-label on a table cell.
const srOnly = (text) => `<span class="visually-hidden">${text}</span>`

/**
 * A date input's value as a day number. Returns null when it is empty (clearing
 * `out`) or outside the input's min and max (explaining the range in `out`).
 */
function readDate(input, out) {
  flagField(input)
  if (Number.isNaN(input.valueAsNumber)) {
    out.innerHTML = ''
    return null
  }
  if (!input.validity.valid) {
    const [first, last] = dayRange(state.model)
    showError(out, `Choose a date from ${fmt('medium', first)} to ${fmt('medium', last)}.`)
    flagField(input, out)
    return null
  }
  return Math.floor(input.valueAsNumber / DAY_MS)
}

/** Every change to the converter's date goes through here, so it stays inside the covered range. */
function setConvertDay(n) {
  const [first, last] = dayRange(state.model)
  state.convertDay = Math.min(Math.max(n, first), last)
}

const quarterOf = (month) => (month === 13 ? 'rest' : `q${Math.ceil(month / 3)}`)

/** The Gregorian months that days `first` to `last` touch, each as [its first day, its length]. */
function gregorianMonths(first, last) {
  const a = fromDayNumber(first)
  const z = fromDayNumber(last)
  const months = []
  for (let [y, m] = [a.year, a.month]; y * 12 + m <= z.year * 12 + z.month; m === 12 ? (y++, (m = 1)) : m++) {
    const start = dayNumber(y, m, 1)
    months.push([start, dayNumber(m === 12 ? y + 1 : y, m === 12 ? 1 : m + 1, 1) - start])
  }
  return months
}

// ---------------------------------------------------------------------------
// Hero

function renderHero() {
  const d = state.today
  $('today-code').textContent = code(d)
  // longName() in two unbreakable halves, so a narrow column breaks only after the comma.
  const name = longName(d, state.era)
  const comma = name.indexOf(', ') + 1
  const halves = comma ? [name.slice(0, comma), name.slice(comma + 1)] : [name]
  $('today-long').replaceChildren(
    ...halves.flatMap((text, i) => [i ? ' ' : '', Object.assign(document.createElement('span'), { textContent: text })]),
  )
  $('today-greg').textContent = fmt('long', TODAY)
  renderEraNote()
  $('today-note').textContent = d.special
    ? 'Today sits outside the week: it belongs to no month and no weekday.'
    : isLeapWeek(d)
      ? 'This is the leap week, which comes every 5 or 6 years.'
      : `The ${ordinal(d.day)} of every month is always a ${WEEKDAYS[d.weekday]}.`

  // The equinox-aligned model moves New Year to the equinox day, so say why today's date and weekday changed.
  // Models that start a year together can still part at its end: the equinox-aligned Year Day or Leap Day can
  // fall after the continuous-week model has begun its next year, so compare today's dates, not just the New Years.
  const nyWeek = newYear(d.startYear, 'week')
  const nyEquinox = newYear(d.startYear, 'equinox')
  const w = toDawn(TODAY, 'week')
  $('model-note').hidden = state.model !== 'equinox'
  $('model-note').textContent =
    w.year === d.year && code(w) === code(d)
      ? `Both models start this year on ${fmt('weekdayMonthDay', nyEquinox)}, so the dates match.`
      : nyWeek === nyEquinox
        ? `Both models start this year on ${fmt('weekdayMonthDay', nyEquinox)}, but the continuous week is already in its next year, so today is ${code(d)} rather than ${code(w)}.`
        : `Aligned to the equinox, the year starts on the equinox day, ${fmt('weekdayMonthDay', nyEquinox)}, instead of the nearest Monday, ${fmt('monthDay', nyWeek)}, so today is ${code(d)} rather than ${code(w)}, and the Dawn week runs on its own.`

  // Horizon: 13 equal months, the sun at today's position.
  const length = yearLength(d.startYear, state.model)
  const position = (d.dayOfYear - 0.5) / length
  const segments = MONTHS.map((name, i) => {
    const current = d.month === i + 1 ? ' is-current' : ''
    return `<span class="segment ${quarterOf(i + 1)}${current}" title="${name}">${name[0]}</span>`
  }).join('')
  const extra = length - 364
  const extraSegment = extra > 0 ? `<span class="segment extra" style="flex-grow:${extra / 28}"></span>` : ''
  $('horizon').innerHTML = `
    <div class="segments">${segments}${extraSegment}</div>
    <span class="sun-window" style="left:${(position * 100).toFixed(2)}%"><span class="sun"></span></span>
    <span class="horizon-label">New Year at the March equinox</span>`
}

// What the chosen era counts from, under today's date, where a year first appears. Fixed text, so
// innerHTML is safe here.
function renderEraNote() {
  const about = '<a href="#years-faq">About year numbering</a>'
  $('era-note').innerHTML = {
    dawn: `Years count from 2028, a provisional date for the arrival of artificial general intelligence (AGI). ${about}`,
    human: `Years count from 10,000 BCE, near the beginnings of farming. ${about}`,
  }[state.era]
}

function ordinal(n) {
  const s = ['th', 'st', 'nd', 'rd']
  const v = n % 100
  return n + (s[(v - 20) % 10] || s[v] || s[0])
}

// ---------------------------------------------------------------------------
// Year at a glance

function renderYear() {
  const Y = state.gridYear
  const { model } = state
  const start = newYear(Y, model)
  const length = yearLength(Y, model)
  const long = isLongYear(Y, model)
  const year = dawnYear(Y)
  // This year's equinox day can fall just before New Year, and next year's
  // at the end of Mindfulness, so mark both.
  const equinoxes = [equinoxDay(Y), equinoxDay(Y + 1)]

  $('year-title').textContent = yearName(year, state.era)
  const extras = model === 'week' ? (long ? 'a leap week' : '') : long ? 'Year Day and Leap Day' : 'Year Day'
  $('year-span').textContent =
    `${fmt('medium', start)} to ${fmt('medium', start + length - 1)}: ${length} days` +
    (extras ? `, including ${extras}.` : '.')

  updateYearNav('year', Y)

  const cell = (n, month, dawnDay, leapWeek) => {
    const { day } = fromDayNumber(n)
    const isToday = n === TODAY
    const isEquinox = equinoxes.includes(n)
    // On the 1st, "Apr" stands in for the number.
    const greg = day === 1 ? fmt('monthShort', n) : day
    const classes = [leapWeek && 'is-extra', isToday && 'is-today', isEquinox && 'is-equinox'].filter(Boolean)
    const label = `${MONTHS[month - 1]} ${dawnDay}, ${fmt('long', n)}${leapWeek ? ', leap week' : ''}${isToday ? ', today' : ''}${isEquinox ? ', March equinox day' : ''}`
    return `<td class="${classes.join(' ')}">${srOnly(label)}<span class="d" aria-hidden="true">${dawnDay}</span><span class="g" aria-hidden="true">${greg}</span></td>`
  }

  const weekdayHeads = WEEKDAYS.map((name) => `<th scope="col"><span aria-hidden="true">${name.slice(0, 2)}</span>${srOnly(name)}</th>`).join('')

  const monthTable = (m) => {
    const first = start + (m - 1) * 28
    const days = monthLength(Y, m, model)
    let rows = ''
    for (let w = 0; w * 7 < days; w++) {
      rows += '<tr>'
      for (let i = 0; i < 7; i++) rows += cell(first + w * 7 + i, m, w * 7 + i + 1, w >= 4)
      rows += '</tr>'
    }
    const range = `${fmt('dayMonth', first)} to ${fmt('dayMonth', first + days - 1)}`
    return `
      <div class="month-card"><table class="month">
        <caption><div class="cap"><span class="letter" aria-hidden="true">${MONTHS[m - 1][0]}</span><span class="name">${MONTHS[m - 1]}</span><span class="range">${range}</span></div></caption>
        <thead><tr>${weekdayHeads}</tr></thead>
        <tbody>${rows}</tbody>
      </table></div>`
  }

  const outsideWeek = () => {
    if (model !== 'equinox') return ''
    const days = [
      ['Leap Day', fromDawn(year, 'leap-day', null, model)],
      ['Year Day', fromDawn(year, 'year-day', null, model)],
    ]
    return `<div class="outside-week">${days
      .filter(([, n]) => n !== null)
      .map(
        ([name, n]) =>
          `<p class="extra-day${n === TODAY ? ' is-today' : ''}"><span class="d">${name}</span><span class="g">${fmt('dayMonth', n)}</span>${n === TODAY ? srOnly(', today') : ''}</p>`,
      )
      .join('')}<p class="outside-note">Outside the week</p></div>`
  }

  const column = (label, note, cls, months, extra = '') => `
    <div class="column ${cls}">
      <h3>${label}<span>${note}</span></h3>
      <div class="column-months">${months.map(monthTable).join('')}</div>
      ${extra}
    </div>`

  // The Gregorian view: the real Gregorian months this Dawn year spans, each day with its Dawn code.
  // Days before New Year or after the year's last day show only their Gregorian number.
  const last = start + length - 1
  const gregCell = (n) => {
    const { day } = fromDayNumber(n)
    const isEquinox = equinoxes.includes(n)
    const isToday = n === TODAY
    const suffix = `${isToday ? ', today' : ''}${isEquinox ? ', March equinox day' : ''}`
    if (n < start || n > last) {
      // An empty code line keeps rows the same height; the equinox can fall just before New Year.
      const classes = ['is-outside', isToday && 'is-today', isEquinox && 'is-equinox'].filter(Boolean)
      return `<td class="${classes.join(' ')}">${srOnly(fmt('long', n) + suffix)}<span class="gday" aria-hidden="true">${day}</span><span class="dcode" aria-hidden="true">&nbsp;</span></td>`
    }
    const d = toDawn(n, model)
    const classes = [(d.special || isLeapWeek(d)) && 'is-extra', isToday && 'is-today', isEquinox && 'is-equinox'].filter(Boolean)
    const label = `${fmt('long', n)}, ${dayName(d)}${isLeapWeek(d) ? ', leap week' : ''}${suffix}`
    return `<td class="${classes.join(' ')}">${srOnly(label)}<span class="gday" aria-hidden="true">${day}</span><span class="dcode" aria-hidden="true">${code(d)}</span></td>`
  }
  const gregMonth = ([first, days]) => {
    const lead = weekday(first)
    const slots = [...Array(lead).fill(null), ...Array.from({ length: days }, (_, i) => first + i)]
    while (slots.length % 7) slots.push(null)
    let rows = ''
    for (let i = 0; i < slots.length; i += 7) {
      rows += `<tr>${slots.slice(i, i + 7).map((n) => (n === null ? '<td></td>' : gregCell(n))).join('')}</tr>`
    }
    return `
      <div class="month-card"><table class="month">
        <caption class="greg-cap">${fmt('monthYear', first)}</caption>
        <thead><tr>${weekdayHeads}</tr></thead>
        <tbody>${rows}</tbody>
      </table></div>`
  }
  $('year-grid').innerHTML =
    state.show === 'greg'
      ? gregorianMonths(start, last).map(gregMonth).join('')
      : [1, 2, 3, 4].map((q) => column(`Q${q}`, '12 weeks', `q${q}`, [q * 3 - 2, q * 3 - 1, q * 3])).join('') +
        column('Rest', `${monthLength(Y, 13, model) / 7} weeks`, 'rest', [13], outsideWeek())
}

// ---------------------------------------------------------------------------
// The Moon

/** The Moon at `age` (0 new, 0.5 full), lit on the right while waxing, as seen from the north. A full
    moon's ring is drawn in the same picture, so it stays centred on the disc at any size. */
function moonDisc(age, full = false) {
  const waxing = age < 0.5
  const crescent = waxing ? age < 0.25 : age > 0.75
  // The lit half circle, then the terminator, half an ellipse, back to the top: it bulges toward
  // the lit side for a crescent and away from it past the quarter.
  const limb = `A1 1 0 0 ${waxing ? 1 : 0} 0 1`
  const terminator = `A${Math.abs(Math.cos(2 * Math.PI * age)).toFixed(3)} 1 0 0 ${waxing === crescent ? 0 : 1} 0 -1`
  return `<svg class="moon-disc" viewBox="-1.2 -1.2 2.4 2.4" aria-hidden="true"><circle class="dark" r="1" /><path class="lit" d="M0 -1 ${limb} ${terminator}Z" /><circle class="edge" r="1" />${full ? '<circle class="ring" r="1.33" />' : ''}</svg>`
}

function renderMoon() {
  const Y = state.moonYear
  const { model } = state
  const greg = state.moonShow === 'greg'
  const start = newYear(Y, model)
  const length = yearLength(Y, model)
  const last = start + length - 1
  const year = dawnYear(Y)
  // The Gregorian view shows the whole Gregorian months the Dawn year touches, as the year grid does,
  // so it can begin before New Year and end after the year's last day.
  const gregMonths = gregorianMonths(start, last)
  const [from, to] = greg ? [gregMonths[0][0], gregMonths.at(-1)[0] + gregMonths.at(-1)[1] - 1] : [start, last]
  const fulls = moonPhases(from, to)
    .filter((p) => p.kind === 'full')
    .map((p) => p.day)
  const fullsIn = (first, days) => fulls.filter((n) => n >= first && n < first + days)

  $('moon-title').textContent = yearName(year, state.era)
  updateYearNav('moon', Y)
  // The hatched days this year has, if any: the leap week, or Year Day and maybe Leap Day.
  const extraLabel = greg ? '' : model === 'week' ? (length > 364 ? 'Leap week' : '') : length === 366 ? 'Leap Day and Year Day' : 'Year Day'
  $('moon-legend-extra').hidden = !extraLabel
  $('moon-legend-extra-label').textContent = extraLabel

  // The full moon and today read out as dates; the other discs are decoration, so a row doesn't read
  // out 28 dates before its "Full on" cell.
  const dawnDate = (n) => {
    const d = toDawn(n, model)
    return d.special ? dayName(d) : `${MONTHS[d.month - 1]} ${d.day}`
  }
  const disc = (n) => {
    const isFull = fulls.includes(n)
    const isToday = n === TODAY
    const classes = ['moon-day', isFull && 'is-full', isToday && 'is-today'].filter(Boolean)
    const label = (isFull || isToday) && `${greg ? '' : `${dawnDate(n)}, `}${fmt('long', n)}${isFull ? ', full moon' : ''}${isToday ? ', today' : ''}`
    return `<span class="${classes.join(' ')}">${label ? srOnly(label) : ''}${moonDisc(moonAge(n), isFull)}</span>`
  }
  // `columns` keeps short Gregorian months on the same 31-day grid as long ones.
  const week = (first, days, extra, columns = days) =>
    `<span class="moon-week${extra ? ' is-extra' : ''}" style="--days:${columns}">${Array.from({ length: days }, (_, i) => disc(first + i)).join('')}</span>`
  // Dawn days by code, Leap Day and Year Day by name, Gregorian days by date; phones get the short form.
  const note = (first, days) => {
    const here = fullsIn(first, days)
    if (!here.length) return '<span class="long-label">No full moon</span><span class="short-label">None</span>'
    const long = here.map((n) => {
      if (greg) return fmt('dayMonth', n)
      const d = toDawn(n, model)
      return d.special ? dayName(d) : code(d)
    })
    const short = greg ? here.map((n) => fromDayNumber(n).day) : long
    return `<span class="long-label">Full on ${long.join(' and ')}</span><span class="short-label">${short.join(', ')}</span>`
  }
  // The tint goes on the cells, not the row, so it stays out of the gap before a quarter.
  const row = (cls, letter, name, cells, first, days, startsQuarter = false) => `
    <tr${startsQuarter ? ' class="starts-quarter"' : ''}>
      <th scope="row" class="${cls}"><span class="letter" aria-hidden="true">${letter}</span><span class="name">${name}</span></th>
      <td class="${cls}"><span class="moon-weeks">${cells}</span></td>
      <td class="${cls} moon-full">${note(first, days)}</td>
    </tr>`

  let rows
  if (greg) {
    rows = gregMonths.map(([first, days], i) => {
      const { year: gYear, month } = fromDayNumber(first)
      // "Mar 2026" on screen, "March 2026" to screen readers; phones show the year only on the first row and January.
      const name = `<span class="visually-hidden">${fmt('monthYear', first)}</span><span aria-hidden="true">${gYear}</span>`
      const cls = i === 0 || month === 1 ? 'plain shows-name' : 'plain'
      // A wider gap before each Gregorian quarter.
      return row(cls, fmt('monthShort', first), name, week(first, days, false, 31), first, days, i > 0 && month % 3 === 1)
    })
  } else {
    rows = MONTHS.map((name, i) => {
      const first = start + i * 28
      const days = monthLength(Y, i + 1, model)
      const weeks = Array.from({ length: days / 7 }, (_, w) => week(first + w * 7, 7, w >= 4)).join('')
      // A wider gap before each quarter and before Mindfulness.
      return row(quarterOf(i + 1), name[0], name, weeks, first, days, i > 0 && i % 3 === 0)
    })
    // The equinox-aligned year ends with Leap Day and Year Day, outside the week.
    if (model === 'equinox') {
      const days = length - 364
      const name = days === 2 ? 'Leap Day and Year Day' : 'Year Day'
      rows.push(row('rest shows-name', '', name, week(start + 364, days, true), start + 364, days))
    }
  }

  // Column heads: weekdays over Dawn weeks, dates over Gregorian days.
  const heads = (labels) => `<span class="moon-week" style="--days:${labels.length}">${labels.map((l) => `<span>${l}</span>`).join('')}</span>`
  const weekCount = model === 'week' ? length / 7 - 48 : 4
  const columnHeads = greg
    ? heads(Array.from({ length: 31 }, (_, i) => i + 1))
    : heads(WEEKDAYS.map((name) => name[0])).repeat(weekCount)
  const range = `${fmt('monthYear', from)} to ${fmt('monthYear', to)}`
  // Each row splits into this many equal week slots, so every month's discs match.
  $('moon-table').style.setProperty('--weeks', greg ? 1 : weekCount)
  $('moon-table').classList.toggle('is-greg', greg)
  $('moon-table').innerHTML = `
    <caption class="visually-hidden">Full moons in ${greg ? `Gregorian months, ${range}` : yearName(year, state.era)}</caption>
    <thead><tr>
      <th scope="col"><span class="visually-hidden">Month</span></th>
      <th scope="col"><span class="visually-hidden">Phase of the Moon each day</span><span class="moon-weeks" aria-hidden="true">${columnHeads}</span></th>
      <th scope="col"><span class="visually-hidden">Full moon</span></th>
    </tr></thead>
    <tbody>${rows.join('')}</tbody>`

  const months = greg
    ? gregMonths.map(([first, days]) => [fmt('monthYear', first), first, days])
    : MONTHS.map((name, i) => [name, start + i * 28, monthLength(Y, i + 1, model)])
  const counts = months.map(([name, first, days]) => [name, fullsIn(first, days).length])
  const none = counts.filter(([, c]) => c === 0).map(([name]) => `${name} has none.`)
  const two = counts.filter(([, c]) => c === 2).map(([name]) => (greg ? `${name} has two: a blue moon.` : `${name} has two.`))
  // Aligned to the equinox, a full moon can fall on Leap Day or Year Day, outside every month.
  const outside = greg ? [] : fulls.filter((n) => n >= start + 364).map((n) => `One falls on ${dayName(toDawn(n, model))}.`)
  $('moon-span').textContent = [
    greg ? `${range}: ${fulls.length} full moons.` : `${fulls.length} full moons.`,
    ...none,
    ...two,
    !none.length && !two.length && 'Every month has one.',
    ...outside,
  ]
    .filter(Boolean)
    .join(' ')
}

// ---------------------------------------------------------------------------
// Converter

function describe(dawn) {
  const parts = [`<strong class="out-code">${code(dawn)}</strong>`, `<span class="out-long">${longName(dawn, state.era)}</span>`]
  let note
  if (dawn.special) note = 'Outside the week: no month and no weekday.'
  else if (state.model === 'week') note = `${WEEKDAYS[dawn.weekday]}, as in the Gregorian calendar.`
  else note = `${WEEKDAYS[dawn.weekday]} in the Dawn week. Aligned to the equinox, the week can differ from today's.`
  if (isLeapWeek(dawn)) note += ' This day is in the leap week.'
  parts.push(`<span class="out-note">${note}</span>`)
  return parts.join('')
}

const isSpecialDay = (monthValue) => monthValue === 'leap-day' || monthValue === 'year-day'

/** Month options change with the model: the equinox-aligned model adds Leap Day and Year Day. */
function fillMonthSelect() {
  const select = $('dawn-month')
  const value = select.value
  const options = MONTHS.map((name, i) => `<option value="${i + 1}">${name[0]}: ${name}</option>`)
  if (state.model === 'equinox') options.push('<option value="leap-day">Leap Day</option>', '<option value="year-day">Year Day</option>')
  select.innerHTML = options.join('')
  if ([...select.options].some((o) => o.value === value)) select.value = value
}

function renderConverter({ fromDawnForm = false } = {}) {
  const n = state.convertDay
  const dawn = toDawn(n, state.model)
  for (const id of CONVERTER_FIELDS) flagField($(id))
  $('greg-input').value = isoDate(n)
  $('greg-out').innerHTML = describe(dawn)

  if (!fromDawnForm) {
    $('dawn-month').value = dawn.special ?? String(dawn.month)
    // Year Day and Leap Day have no day number; the field keeps its last value, disabled.
    if (!dawn.special) $('dawn-day').value = dawn.day
    $('dawn-year').value = eraYear(dawn.year, state.era)
  }
  $('dawn-day').disabled = isSpecialDay($('dawn-month').value)
  $('dawn-out').innerHTML = `<strong class="out-greg">${fmt('long', n)}</strong>`
}

function readDawnForm() {
  state.convertTouched = true
  const monthValue = $('dawn-month').value
  const special = isSpecialDay(monthValue)
  const month = special ? monthValue : Number(monthValue)
  const day = special ? null : $('dawn-day').valueAsNumber
  const { era } = state
  const yearInput = $('dawn-year').valueAsNumber
  const year = fromEraYear(yearInput, era)
  $('dawn-day').disabled = special
  if (!special && !(Number.isInteger(day) && day >= 1)) return showDawnError('Enter a day.', 'dawn-day')
  if (!Number.isInteger(yearInput) || year < FIRST_YEAR || year > LAST_YEAR) {
    return showDawnError(`Choose a year from ${formatYear(FIRST_YEAR, era)} to ${formatYear(LAST_YEAR, era)}.`, 'dawn-year')
  }
  const n = fromDawn(year, month, day, state.model)
  if (n === null) {
    if (special) return showDawnError(`${yearName(year, era)} has no Leap Day. Leap Day comes about every 4 years.`, 'dawn-year')
    if (month === 13 && state.model === 'equinox') {
      return showDawnError('Aligned to the equinox, Mindfulness has 28 days; Year Day and Leap Day follow it.', 'dawn-day')
    }
    if (month === 13 && day > 28 && day <= 35) {
      return showDawnError(`${yearName(year, era)} has no leap week, so Mindfulness ends on day 28.`, 'dawn-day')
    }
    return showDawnError(
      month === 13 ? 'Mindfulness has 28 days, or 35 in a leap-week year.' : 'Months have 28 days.',
      'dawn-day',
    )
  }
  setConvertDay(n)
  renderConverter({ fromDawnForm: true })
  announce($('dawn-out'))
}

/** An error on one side of the converter clears the other side, so the two never disagree. */
function showDawnError(message, fieldId) {
  for (const id of CONVERTER_FIELDS) flagField($(id))
  showError($('dawn-out'), message)
  flagField($(fieldId), $('dawn-out'))
  $('greg-out').innerHTML = ''
  announce($('dawn-out'))
}

function readGregInput() {
  state.convertTouched = true
  const n = readDate($('greg-input'), $('greg-out'))
  if (n === null) {
    $('dawn-out').innerHTML = ''
    for (const id of CONVERTER_FIELDS.slice(1)) flagField($(id))
  } else {
    setConvertDay(n)
    renderConverter()
  }
  announce($('greg-out'))
}

// ---------------------------------------------------------------------------
// Birthday

function renderBirthday() {
  const out = $('birth-out')
  const birth = readDate($('birth-input'), out)
  if (birth === null) return
  const { model, era } = state
  const b = toDawn(birth, model)
  const name = dayName(b)

  let summary
  if (b.special) summary = `Your Dawn birthday is ${name}, which sits outside the week, so it has no weekday.`
  else summary = `Your Dawn birthday is ${code(b)}, ${name}. It is always a ${WEEKDAYS[b.weekday]}.`
  if (b.special === 'leap-day') summary += ' Leap Day exists only in long years, so it comes round about every 4 years.'
  if (isLeapWeek(b)) summary += ' That day is in the leap week, so it comes round every 5 or 6 years.'

  // The next five birthdays, starting with this year's if it hasn't passed.
  const rows = []
  for (let y = state.today.year; rows.length < 5 && y <= LAST_YEAR; y++) {
    const n = fromDawn(y, b.special ?? b.month, b.day, model)
    if (n !== null && n > birth && n >= TODAY) rows.push(`<tr><td>${formatYear(y, era)}</td><td>${fmt('long', n)}</td></tr>`)
  }

  out.innerHTML = `
    <p class="birth-summary">${summary}</p>
    <p>You were born on ${longName(b, era)}, ${fmt('long', birth)}.</p>
    <table class="next-birthdays">
      <caption>Your next birthdays</caption>
      <thead><tr><th scope="col">Year</th><th scope="col">Gregorian date</th></tr></thead>
      <tbody>${rows.join('')}</tbody>
    </table>`
}

// ---------------------------------------------------------------------------
// Wiring

// The date pickers cover the same years as the Dawn form and the year view.
function setDateLimits() {
  const [first, last] = dayRange(state.model)
  for (const input of [$('greg-input'), $('birth-input')]) {
    input.min = isoDate(first)
    input.max = isoDate(last)
  }
}

// The Dawn form's year field takes years in the chosen era.
function setYearLimits() {
  $('dawn-year').min = eraYear(FIRST_YEAR, state.era)
  $('dawn-year').max = eraYear(LAST_YEAR, state.era)
  $('year-era').textContent = state.era === 'human' ? ' (HE)' : ''
}

// The year-numbering rule shows this year in the Dawn and Human Eras, whichever era is chosen.
function renderThisYear() {
  $('this-year').textContent = formatYear(state.today.year)
  $('this-year-he').textContent = formatYear(state.today.year, 'human')
}

function renderAll() {
  state.today = toDawn(TODAY, state.model)
  state.gridYear ??= state.today.startYear
  state.moonYear ??= state.today.startYear
  setDateLimits()
  setYearLimits()
  setConvertDay(state.convertDay) // the two models' ranges start on different days
  fillMonthSelect()
  renderThisYear()
  renderHero()
  renderYear()
  renderMoon()
  renderConverter()
  renderBirthday()
}

for (const radio of document.querySelectorAll('input[name="model"]')) {
  radio.addEventListener('change', () => {
    state.model = radio.value
    cancelAnnouncement()
    renderAll()
  })
}
for (const radio of document.querySelectorAll('input[name="era"]')) {
  radio.addEventListener('change', () => {
    state.era = radio.value
    cancelAnnouncement()
    renderAll()
  })
}

// A link to a closed question opens it, since not every browser opens <details> for a fragment:
// links clicked on the page, and the page's own URL on load or Back and Forward.
const openQuestion = (hash) => {
  if (!hash) return
  let id
  try {
    id = decodeURIComponent(hash.slice(1))
  } catch {
    return // a malformed fragment such as #% names no question
  }
  const target = document.getElementById(id)
  if (target instanceof HTMLDetailsElement) target.open = true
}
document.addEventListener('click', (e) => openQuestion(e.target.closest('a[href^="#"]')?.hash))
window.addEventListener('hashchange', () => openQuestion(location.hash))
openQuestion(location.hash)

// Year at a glance and the Moon each page through years with their own arrows and Go to current year
// button, ids prefixed with `nav`, each showing the start year in state[key].
function updateYearNav(nav, Y) {
  $(`${nav}-prev`).disabled = Y <= FIRST_START_YEAR
  $(`${nav}-next`).disabled = Y >= LAST_START_YEAR
  // Only offered once the reader has moved away from the current year.
  $(`${nav}-today`).hidden = Y === state.today.startYear
}

function wireYearNav(nav, key, render) {
  for (const [id, otherId, step] of [
    [`${nav}-prev`, `${nav}-next`, -1],
    [`${nav}-next`, `${nav}-prev`, 1],
  ]) {
    $(id).addEventListener('click', () => {
      state[key] += step
      render()
      announce($(`${nav}-title`))
      // At either end of the range the arrow disables itself, which would drop keyboard focus to the page.
      if ($(id).disabled) $(otherId).focus()
    })
  }
  $(`${nav}-today`).addEventListener('click', () => {
    state[key] = state.today.startYear
    render()
    announce($(`${nav}-title`))
    // The button just hid itself; keep keyboard focus in the year controls.
    $($(`${nav}-next`).disabled ? `${nav}-prev` : `${nav}-next`).focus()
  })
}
wireYearNav('year', 'gridYear', renderYear)
wireYearNav('moon', 'moonYear', renderMoon)
$('moon-legend-full').innerHTML = moonDisc(0.5, true)

for (const radio of document.querySelectorAll('input[name="moon-show"]')) {
  radio.addEventListener('change', () => {
    state.moonShow = radio.value
    renderMoon()
  })
}

// Which calendar the year grid shows: Dawn, Gregorian, or Dawn with Gregorian dates. The Gregorian
// view lays out real Gregorian months, so switching to or from it re-renders the grid.
function showDates(value) {
  const relayout = (value === 'greg') !== (state.show === 'greg')
  state.show = value
  $('year-grid').dataset.show = value
  $('legend-greg').hidden = value === 'dawn'
  $('legend-greg').textContent = value === 'greg' ? 'Small codes are Dawn dates' : 'Small numbers are Gregorian dates'
  if (relayout && state.gridYear !== null) renderYear()
}
for (const radio of document.querySelectorAll('input[name="show"]')) {
  radio.addEventListener('change', () => showDates(radio.value))
}

$('greg-input').addEventListener('input', readGregInput)
for (const id of ['dawn-month', 'dawn-day', 'dawn-year']) $(id).addEventListener('input', readDawnForm)
$('birth-input').addEventListener('input', () => {
  renderBirthday()
  const out = $('birth-out')
  announce(out.querySelector('.birth-summary') ?? out)
})
for (const form of document.querySelectorAll('form')) form.addEventListener('submit', (e) => e.preventDefault())

// A page left open past midnight, or reopened the next day, moves on to the new today.
// Views the reader left on today follow it; anything they changed stays put.
function refreshToday() {
  const today = localToday()
  if (today === TODAY) return
  const followGrid = state.gridYear === state.today.startYear
  const followMoon = state.moonYear === state.today.startYear
  TODAY = today
  state.today = toDawn(TODAY, state.model)
  if (followGrid) state.gridYear = state.today.startYear
  if (followMoon) state.moonYear = state.today.startYear
  renderThisYear()
  renderHero()
  renderYear()
  renderMoon()
  renderBirthday()
  if (!state.convertTouched) {
    setConvertDay(TODAY)
    renderConverter()
  }
}
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) refreshToday()
})
// A page restored from the back/forward cache may skip visibilitychange.
window.addEventListener('pageshow', (e) => {
  if (e.persisted) refreshToday()
})
setInterval(refreshToday, 60_000)

// The settings panel is a popover only on phones; close it if the screen widens past that, where its
// switches return to the header.
matchMedia('(width > 44rem)').addEventListener('change', (e) => {
  const panel = $('masthead-controls')
  if (e.matches && panel.matches(':popover-open')) panel.hidePopover()
})

// The sticky masthead changes height with the screen; scroll-padding-top in styles.css clears it.
new ResizeObserver(([entry]) => {
  document.documentElement.style.setProperty('--masthead-height', `${entry.borderBoxSize[0].blockSize}px`)
}).observe(document.querySelector('.masthead'))

showDates(checked('show'))
renderAll()
