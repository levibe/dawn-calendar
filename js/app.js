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
  phase: Number(checked('phase')),
  today: null, // TODAY as a Dawn date in the current phase, set by renderAll
  gridYear: null,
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

// The outputs stay quiet, since one form's input rewrites both converter outputs and a phase change
// rewrites all three. Each form reads out only its own result through this one status region, once
// typing pauses, so a half-typed year like "-" isn't read out as an error. Emptying the region first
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
    const [first, last] = dayRange(state.phase)
    showError(out, `Choose a date from ${fmt('medium', first)} to ${fmt('medium', last)}.`)
    flagField(input, out)
    return null
  }
  return Math.floor(input.valueAsNumber / DAY_MS)
}

/** Every change to the converter's date goes through here, so it stays inside the covered range. */
function setConvertDay(n) {
  const [first, last] = dayRange(state.phase)
  state.convertDay = Math.min(Math.max(n, first), last)
}

const quarterOf = (month) => (month === 13 ? 'rest' : `q${Math.ceil(month / 3)}`)

// ---------------------------------------------------------------------------
// Hero

function renderHero() {
  const d = state.today
  $('today-code').textContent = code(d)
  // longName() in two unbreakable halves, so a narrow column breaks only after the comma.
  const name = longName(d)
  const comma = name.indexOf(', ') + 1
  const halves = [name.slice(0, comma), name.slice(comma + 1)].map((text) =>
    Object.assign(document.createElement('span'), { textContent: text }),
  )
  $('today-long').replaceChildren(halves[0], ' ', halves[1])
  $('today-greg').textContent = fmt('long', TODAY)
  $('today-note').textContent = d.special
    ? 'Today sits outside the week: it belongs to no month and no weekday.'
    : isLeapWeek(d)
      ? 'This is the leap week, which comes every 5 or 6 years.'
      : `The ${ordinal(d.day)} of every month is always a ${WEEKDAYS[d.weekday]}.`

  // Phase 2 moves New Year to the equinox day, so say why today's date and weekday changed.
  // Phases that start a year together can still part at its end: Phase 2's Year Day or Leap Day can fall
  // after Phase 1 has begun its next year, so compare today's dates, not just the New Years.
  const ny1 = newYear(d.startYear, 1)
  const ny2 = newYear(d.startYear, 2)
  const p1 = toDawn(TODAY, 1)
  $('phase-note').hidden = state.phase !== 2
  $('phase-note').textContent =
    p1.year === d.year && code(p1) === code(d)
      ? `Both phases start this year on ${fmt('weekdayMonthDay', ny2)}, so the dates match.`
      : ny1 === ny2
        ? `Both phases start this year on ${fmt('weekdayMonthDay', ny2)}, but Phase 1 is already in its next year, so today is ${code(d)} rather than ${code(p1)}.`
        : `In Phase 2 the year starts on the equinox day, ${fmt('weekdayMonthDay', ny2)}, instead of the nearest Monday, ${fmt('monthDay', ny1)}, so today is ${code(d)} rather than ${code(p1)}, and the Dawn week runs on its own.`

  // Horizon: 13 equal months, the sun at today's position.
  const length = yearLength(d.startYear, state.phase)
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

function ordinal(n) {
  const s = ['th', 'st', 'nd', 'rd']
  const v = n % 100
  return n + (s[(v - 20) % 10] || s[v] || s[0])
}

// ---------------------------------------------------------------------------
// Year at a glance

function renderYear() {
  const Y = state.gridYear
  const { phase } = state
  const start = newYear(Y, phase)
  const length = yearLength(Y, phase)
  const long = isLongYear(Y, phase)
  const year = dawnYear(Y)
  // This year's equinox day can fall just before New Year, and next year's
  // at the end of Mindfulness, so mark both.
  const equinoxes = [equinoxDay(Y), equinoxDay(Y + 1)]

  $('year-title').textContent = yearName(year)
  const extras = phase === 1 ? (long ? 'a leap week' : '') : long ? 'Year Day and Leap Day' : 'Year Day'
  $('year-span').textContent =
    `${fmt('medium', start)} to ${fmt('medium', start + length - 1)}: ${length} days` +
    (extras ? `, including ${extras}.` : '.')

  $('year-prev').disabled = Y <= FIRST_START_YEAR
  $('year-next').disabled = Y >= LAST_START_YEAR
  // Only offered once the reader has moved away from the current year.
  $('year-today').hidden = Y === state.today.startYear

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
    const days = monthLength(Y, m, phase)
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
    if (phase !== 2) return ''
    const days = [['Leap Day', fromDawn(year, 'leap-day', null, 2)], ['Year Day', fromDawn(year, 'year-day', null, 2)]]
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
    const d = toDawn(n, phase)
    const classes = [(d.special || isLeapWeek(d)) && 'is-extra', isToday && 'is-today', isEquinox && 'is-equinox'].filter(Boolean)
    const label = `${fmt('long', n)}, ${dayName(d)}${isLeapWeek(d) ? ', leap week' : ''}${suffix}`
    return `<td class="${classes.join(' ')}">${srOnly(label)}<span class="gday" aria-hidden="true">${day}</span><span class="dcode" aria-hidden="true">${code(d)}</span></td>`
  }
  const gregMonth = ([y, m]) => {
    const first = dayNumber(y, m, 1)
    const days = dayNumber(m === 12 ? y + 1 : y, m === 12 ? 1 : m + 1, 1) - first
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
  const gregMonths = () => {
    const a = fromDayNumber(start)
    const z = fromDayNumber(last)
    const months = []
    for (let [y, m] = [a.year, a.month]; y * 12 + m <= z.year * 12 + z.month; m === 12 ? (y++, (m = 1)) : m++) months.push([y, m])
    return months
  }

  $('year-grid').innerHTML =
    state.show === 'greg'
      ? gregMonths().map(gregMonth).join('')
      : [1, 2, 3, 4].map((q) => column(`Q${q}`, '12 weeks', `q${q}`, [q * 3 - 2, q * 3 - 1, q * 3])).join('') +
        column('Rest', `${monthLength(Y, 13, phase) / 7} weeks`, 'rest', [13], outsideWeek())
}

// ---------------------------------------------------------------------------
// Converter

function describe(dawn) {
  const parts = [`<strong class="out-code">${code(dawn)}</strong>`, `<span class="out-long">${longName(dawn)}</span>`]
  let note
  if (dawn.special) note = 'Outside the week: no month and no weekday.'
  else if (state.phase === 1) note = `${WEEKDAYS[dawn.weekday]}, as in the Gregorian calendar.`
  else note = `${WEEKDAYS[dawn.weekday]} in the Dawn week. In Phase 2 the week can differ from today's.`
  if (isLeapWeek(dawn)) note += ' This day is in the leap week.'
  parts.push(`<span class="out-note">${note}</span>`)
  return parts.join('')
}

const isSpecialDay = (monthValue) => monthValue === 'leap-day' || monthValue === 'year-day'

/** Month options change with the phase: Phase 2 adds Leap Day and Year Day. */
function fillMonthSelect() {
  const select = $('dawn-month')
  const value = select.value
  const options = MONTHS.map((name, i) => `<option value="${i + 1}">${name[0]}: ${name}</option>`)
  if (state.phase === 2) options.push('<option value="leap-day">Leap Day</option>', '<option value="year-day">Year Day</option>')
  select.innerHTML = options.join('')
  if ([...select.options].some((o) => o.value === value)) select.value = value
}

function renderConverter({ fromDawnForm = false } = {}) {
  const n = state.convertDay
  const dawn = toDawn(n, state.phase)
  for (const id of CONVERTER_FIELDS) flagField($(id))
  $('greg-input').value = isoDate(n)
  $('greg-out').innerHTML = describe(dawn)

  if (!fromDawnForm) {
    $('dawn-month').value = dawn.special ?? String(dawn.month)
    // Year Day and Leap Day have no day number; the field keeps its last value, disabled.
    if (!dawn.special) $('dawn-day').value = dawn.day
    $('dawn-year').value = dawn.year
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
  const year = $('dawn-year').valueAsNumber
  $('dawn-day').disabled = special
  if (!special && !(Number.isInteger(day) && day >= 1)) return showDawnError('Enter a day.', 'dawn-day')
  if (!Number.isInteger(year) || year < FIRST_YEAR || year > LAST_YEAR) {
    return showDawnError(`Choose a year from ${formatYear(FIRST_YEAR)} to ${formatYear(LAST_YEAR)}.`, 'dawn-year')
  }
  const n = fromDawn(year, month, day, state.phase)
  if (n === null) {
    if (special) return showDawnError(`${yearName(year)} has no Leap Day. Leap Day comes about every 4 years.`, 'dawn-year')
    if (month === 13 && state.phase === 2) {
      return showDawnError('In Phase 2, Mindfulness has 28 days; Year Day and Leap Day follow it.', 'dawn-day')
    }
    if (month === 13 && day > 28 && day <= 35) {
      return showDawnError(`${yearName(year)} has no leap week, so Mindfulness ends on day 28.`, 'dawn-day')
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
  const { phase } = state
  const b = toDawn(birth, phase)
  const name = dayName(b)

  let summary
  if (b.special) summary = `Your Dawn birthday is ${name}, which sits outside the week, so it has no weekday.`
  else summary = `Your Dawn birthday is ${code(b)}, ${name}. It is always a ${WEEKDAYS[b.weekday]}.`
  if (b.special === 'leap-day') summary += ' Leap Day exists only in long years, so it comes round about every 4 years.'
  if (isLeapWeek(b)) summary += ' That day is in the leap week, so it comes round every 5 or 6 years.'

  // The next five birthdays, starting with this year's if it hasn't passed.
  const rows = []
  for (let y = state.today.year; rows.length < 5 && y <= LAST_YEAR; y++) {
    const n = fromDawn(y, b.special ?? b.month, b.day, phase)
    if (n !== null && n > birth && n >= TODAY) rows.push(`<tr><td>${formatYear(y)}</td><td>${fmt('long', n)}</td></tr>`)
  }

  out.innerHTML = `
    <p class="birth-summary">${summary}</p>
    <p>You were born on ${longName(b)}, ${fmt('long', birth)}.</p>
    <table class="next-birthdays">
      <caption>Your next birthdays</caption>
      <thead><tr><th scope="col">Dawn year</th><th scope="col">Gregorian date</th></tr></thead>
      <tbody>${rows.join('')}</tbody>
    </table>`
}

// ---------------------------------------------------------------------------
// Wiring

// The date pickers cover the same years as the Dawn form and the year view.
function setDateLimits() {
  const [first, last] = dayRange(state.phase)
  for (const input of [$('greg-input'), $('birth-input')]) {
    input.min = isoDate(first)
    input.max = isoDate(last)
  }
}

function renderAll() {
  state.today = toDawn(TODAY, state.phase)
  state.gridYear ??= state.today.startYear
  setDateLimits()
  setConvertDay(state.convertDay) // the two phases' ranges start on different days
  fillMonthSelect()
  $('this-year').textContent = formatYear(state.today.year)
  renderHero()
  renderYear()
  renderConverter()
  renderBirthday()
}

for (const radio of document.querySelectorAll('input[name="phase"]')) {
  radio.addEventListener('change', () => {
    state.phase = Number(radio.value)
    cancelAnnouncement()
    renderAll()
  })
}

for (const [id, otherId, step] of [
  ['year-prev', 'year-next', -1],
  ['year-next', 'year-prev', 1],
]) {
  $(id).addEventListener('click', () => {
    state.gridYear += step
    renderYear()
    // At either end of the range the arrow disables itself, which would drop keyboard focus to the page.
    if ($(id).disabled) $(otherId).focus()
  })
}
$('year-today').addEventListener('click', () => {
  state.gridYear = state.today.startYear
  renderYear()
  // The button just hid itself; keep keyboard focus in the year controls.
  $($('year-next').disabled ? 'year-prev' : 'year-next').focus()
})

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

$('dawn-year').min = FIRST_YEAR
$('dawn-year').max = LAST_YEAR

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
  TODAY = today
  state.today = toDawn(TODAY, state.phase)
  if (followGrid) state.gridYear = state.today.startYear
  $('this-year').textContent = formatYear(state.today.year)
  renderHero()
  renderYear()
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

// The sticky masthead wraps on narrow screens; scroll-padding-top in styles.css clears its height.
new ResizeObserver(([entry]) => {
  document.documentElement.style.setProperty('--masthead-height', `${entry.borderBoxSize[0].blockSize}px`)
}).observe(document.querySelector('.masthead'))

showDates(checked('show'))
renderAll()
