import {
  MONTHS,
  WEEKDAYS,
  EPOCH_YEAR,
  FIRST_START_YEAR,
  LAST_START_YEAR,
  dayRange,
  dayNumber,
  fromDayNumber,
  weekday,
  equinoxDay,
  newYear,
  yearLength,
  toDawn,
  fromDawn,
  code,
  longName,
  formatYear,
} from './dawn.js'

const DAY_MS = 86_400_000
const $ = (id) => document.getElementById(id)

// Day numbers are UTC midnights, so format them in UTC in the reader's locale.
const formatters = {
  long: new Intl.DateTimeFormat(undefined, { timeZone: 'UTC', dateStyle: 'full' }),
  medium: new Intl.DateTimeFormat(undefined, { timeZone: 'UTC', dateStyle: 'medium' }),
  dayMonth: new Intl.DateTimeFormat(undefined, { timeZone: 'UTC', day: 'numeric', month: 'short' }),
  monthShort: new Intl.DateTimeFormat(undefined, { timeZone: 'UTC', month: 'short' }),
}
const fmt = (style, n) => formatters[style].format(new Date(n * DAY_MS))

const now = new Date()
const TODAY = dayNumber(now.getFullYear(), now.getMonth() + 1, now.getDate())

const isoDate = (n) => new Date(n * DAY_MS).toISOString().slice(0, 10)
const parseIso = (value) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  return m ? dayNumber(+m[1], +m[2], +m[3]) : null
}
const inRange = (n) => {
  const [first, last] = dayRange(state.phase)
  return n !== null && n >= first && n <= last
}
const rangeError = () => {
  const [first, last] = dayRange(state.phase)
  return `<span class="out-error">Choose a date from ${fmt('medium', first)} to ${fmt('medium', last)}.</span>`
}

const state = {
  phase: 1,
  gridYear: toDawn(TODAY).startYear,
  convertDay: TODAY,
}

// ---------------------------------------------------------------------------
// Hero

function renderHero() {
  const d = toDawn(TODAY, state.phase)
  $('today-code').textContent = code(d)
  $('today-long').textContent = longName(d)
  $('today-greg').textContent = fmt('long', TODAY)
  $('today-note').textContent = d.special
    ? 'Today sits outside the week: it belongs to no month and no weekday.'
    : d.month === 13 && d.day > 28
      ? 'This is the leap week, which comes every 5 or 6 years.'
      : `The ${ordinal(d.day)} of every month is always a ${WEEKDAYS[d.weekday]}.`

  // Horizon: 13 equal months, the sun at today's position.
  const length = yearLength(d.startYear, state.phase)
  const position = (d.dayOfYear - 0.5) / length
  const segments = MONTHS.map((name, i) => {
    const quarter = i === 12 ? 'rest' : `q${Math.floor(i / 3) + 1}`
    const current = d.month === i + 1 ? ' is-current' : ''
    return `<span class="segment ${quarter}${current}" title="${name}">${name[0]}</span>`
  }).join('')
  const extra = length - 364
  const extraSegment = extra > 0 ? `<span class="segment extra" style="flex-grow:${extra / 28}"></span>` : ''
  $('horizon').innerHTML = `
    <div class="segments">${segments}${extraSegment}</div>
    <span class="sun-window" style="left:${(position * 100).toFixed(2)}%"><span class="sun"></span></span>
    <span class="horizon-label start">New Year at the March equinox</span>`
}

function ordinal(n) {
  const s = ['th', 'st', 'nd', 'rd']
  const v = n % 100
  return n + (s[(v - 20) % 10] || s[v] || s[0])
}

// ---------------------------------------------------------------------------
// Year at a glance

const WEEKDAY_ABBR = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su']

function renderYear() {
  const Y = state.gridYear
  const { phase } = state
  const start = newYear(Y, phase)
  const length = yearLength(Y, phase)
  // This year's equinox day can fall just before New Year, and next year's
  // at the end of Mindfulness, so mark both.
  const equinoxes = [equinoxDay(Y), equinoxDay(Y + 1)]
  const year = Y - EPOCH_YEAR

  $('year-title').textContent = `Year ${formatYear(year)}`
  const extras = []
  if (phase === 1 && length > 364) extras.push('a leap week')
  if (phase === 2) extras.push(length === 366 ? 'Year Day and Leap Day' : 'Year Day')
  $('year-span').textContent =
    `${fmt('medium', start)} to ${fmt('medium', start + length - 1)}: ${length} days` +
    (extras.length ? `, including ${extras.join(' and ')}.` : '.')

  $('year-prev').disabled = Y <= FIRST_START_YEAR
  $('year-next').disabled = Y >= LAST_START_YEAR
  // Only offered once the reader has moved away from the current year.
  $('year-today').hidden = Y === toDawn(TODAY, phase).startYear

  const cell = (n, dawnDay, extraClass = '') => {
    const { day } = fromDayNumber(n)
    // On the 1st, "Apr" stands in for the number; the Gregorian-only view shows "Apr 1".
    const greg = day === 1 ? `<span class="gm">${fmt('monthShort', n)}</span><span class="gd"> 1</span>` : day
    const classes = [extraClass]
    if (n === TODAY) classes.push('is-today')
    if (equinoxes.includes(n)) classes.push('is-equinox')
    const label = `${dawnDay}, ${fmt('long', n)}${n === TODAY ? ', today' : ''}${equinoxes.includes(n) ? ', March equinox day' : ''}`
    return `<td class="${classes.join(' ').trim()}" aria-label="${label}"><span class="d">${dawnDay}</span><span class="g">${greg}</span></td>`
  }

  const monthTable = (m) => {
    const first = start + (m - 1) * 28
    const days = m === 13 && phase === 1 ? length - 12 * 28 : 28
    let rows = ''
    for (let w = 0; w * 7 < days; w++) {
      const leap = w >= 4
      rows += `<tr${leap ? ' class="leap-week"' : ''}>`
      for (let i = 0; i < 7; i++) {
        const idx = w * 7 + i
        rows += cell(first + idx, idx + 1, leap ? 'is-extra' : '')
      }
      rows += '</tr>'
    }
    const range = `${fmt('dayMonth', first)} to ${fmt('dayMonth', first + days - 1)}`
    return `
      <div class="month-card"><table class="month">
        <caption><div class="cap"><span class="letter">${MONTHS[m - 1][0]}</span><span class="name">${MONTHS[m - 1]}</span><span class="range">${range}</span></div></caption>
        <thead><tr>${WEEKDAY_ABBR.map((a, i) => `<th scope="col"><abbr title="${WEEKDAYS[i]}">${a}</abbr></th>`).join('')}</tr></thead>
        <tbody>${rows}</tbody>
      </table></div>`
  }

  const outsideWeek = () => {
    if (phase !== 2) return ''
    const days = []
    if (length === 366) days.push(['Leap Day', start + 364])
    days.push(['Year Day', start + length - 1])
    return `<div class="outside-week">${days
      .map(
        ([name, n]) =>
          `<p class="extra-day${n === TODAY ? ' is-today' : ''}"><span class="d">${name}</span><span class="g">${fmt('dayMonth', n)}</span></p>`,
      )
      .join('')}<p class="outside-note">Outside the week</p></div>`
  }

  const column = (label, note, cls, months, extra = '') => `
    <div class="column ${cls}">
      <h3>${label}<span>${note}</span></h3>
      ${months.map(monthTable).join('')}
      ${extra}
    </div>`

  const restWeeks = phase === 1 ? (length - 12 * 28) / 7 : 4
  $('year-grid').innerHTML =
    [1, 2, 3, 4].map((q) => column(`Q${q}`, '12 weeks', `q${q}`, [q * 3 - 2, q * 3 - 1, q * 3])).join('') +
    column('Rest', `${restWeeks} weeks`, 'rest', [13], outsideWeek())
}

// ---------------------------------------------------------------------------
// Converter

function describe(dawn) {
  const parts = [`<strong class="out-code">${code(dawn)}</strong>`, `<span class="out-long">${longName(dawn)}</span>`]
  let note
  if (dawn.special) note = 'Outside the week: no month and no weekday.'
  else if (state.phase === 1) note = `${WEEKDAYS[dawn.weekday]}, as in the Gregorian calendar.`
  else note = `${WEEKDAYS[dawn.weekday]} in the Dawn week. In Phase 2 the week can differ from today's.`
  if (dawn.month === 13 && dawn.day > 28) note += ' This day is in the leap week.'
  parts.push(`<span class="out-note">${note}</span>`)
  return parts.join('')
}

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
  $('greg-input').value = isoDate(n)
  $('greg-out').innerHTML = describe(dawn)

  if (!fromDawnForm) {
    fillMonthSelect()
    $('dawn-month').value = dawn.special ?? String(dawn.month)
    $('dawn-day').value = dawn.day ?? ''
    $('dawn-year').value = dawn.year
  }
  $('dawn-day').disabled = Boolean(dawn.special) && state.phase === 2
  $('dawn-out').innerHTML = `<strong class="out-greg">${fmt('long', n)}</strong>`
}

function readDawnForm() {
  const monthValue = $('dawn-month').value
  const special = monthValue === 'leap-day' || monthValue === 'year-day'
  const month = special ? monthValue : Number(monthValue)
  const day = special ? null : Number($('dawn-day').value)
  const year = $('dawn-year').valueAsNumber
  $('dawn-day').disabled = special
  // The day field is empty after Leap Day or Year Day was selected.
  if (!special && !(day >= 1)) return showDawnError('Enter a day.')
  if (!Number.isInteger(year) || year + EPOCH_YEAR < FIRST_START_YEAR || year + EPOCH_YEAR > LAST_START_YEAR) {
    return showDawnError(`Choose a year from ${formatYear(FIRST_START_YEAR - EPOCH_YEAR)} to ${formatYear(LAST_START_YEAR - EPOCH_YEAR)}.`)
  }
  const n = fromDawn(year, month, day, state.phase)
  if (n === null) {
    if (special) return showDawnError(`Year ${formatYear(year)} has no Leap Day. Leap Day comes about every 4 years.`)
    if (month === 13 && state.phase === 2) {
      return showDawnError('In Phase 2, Mindfulness has 28 days; Year Day and Leap Day follow it.')
    }
    if (month === 13 && day > 28 && day <= 35) {
      return showDawnError(`Year ${formatYear(year)} has no leap week, so Mindfulness ends on day 28.`)
    }
    return showDawnError(month === 13 ? 'Mindfulness has 28 days, or 35 in a leap-week year.' : 'Months have 28 days.')
  }
  state.convertDay = n
  renderConverter({ fromDawnForm: true })
}

function showDawnError(message) {
  $('dawn-out').innerHTML = `<span class="out-error">${message}</span>`
}

// ---------------------------------------------------------------------------
// Birthday

function renderBirthday() {
  const birth = parseIso($('birth-input').value)
  const out = $('birth-out')
  if (birth === null) {
    out.innerHTML = ''
    return
  }
  if (!inRange(birth)) {
    out.innerHTML = rangeError()
    return
  }
  const { phase } = state
  const b = toDawn(birth, phase)
  const name = b.special === 'year-day' ? 'Year Day' : b.special === 'leap-day' ? 'Leap Day' : `${MONTHS[b.month - 1]} ${b.day}`

  let summary
  if (b.special) summary = `Your Dawn birthday is ${name}, which sits outside the week, so it has no weekday.`
  else summary = `Your Dawn birthday is ${code(b)}, ${name}. It is always a ${WEEKDAYS[b.weekday]}.`
  if (b.special === 'leap-day' || (b.month === 13 && b.day > 28)) {
    summary += ' That day exists only in long years, so it comes round every 4 to 6 years.'
  }

  // The next five birthdays, starting with this year's if it hasn't passed.
  const rows = []
  for (let y = toDawn(TODAY, phase).year; rows.length < 5 && y + EPOCH_YEAR <= LAST_START_YEAR; y++) {
    const n = b.special ? fromDawn(y, b.special, null, phase) : fromDawn(y, b.month, b.day, phase)
    if (n !== null && n >= TODAY) rows.push(`<tr><td>${formatYear(y)}</td><td>${fmt('long', n)}</td></tr>`)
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

// "Why change": the weekday each month starts on, Gregorian vs Dawn.
function renderFirsts() {
  const { year } = fromDayNumber(TODAY)
  const short = new Intl.DateTimeFormat(undefined, { timeZone: 'UTC', weekday: 'short' })
  const item = (label, n) =>
    `<li${weekday(n) === 0 ? ' class="is-monday"' : ''}><span class="firsts-month">${label}</span><span class="firsts-day">${short.format(new Date(n * DAY_MS))}</span></li>`
  $('firsts-year').textContent = year
  $('firsts-greg').innerHTML = [...Array(12)]
    .map((_, m) => item(fmt('monthShort', dayNumber(year, m + 1, 1)), dayNumber(year, m + 1, 1)))
    .join('')
  // Every Dawn month starts on a Monday; any Monday labels it.
  const monday = TODAY - weekday(TODAY)
  $('firsts-dawn').innerHTML = MONTHS.map((name) => item(name[0], monday)).join('')
}

// The date pickers cover the same years as the Dawn form and the year view.
function setDateLimits() {
  const [first, last] = dayRange(state.phase)
  for (const input of [$('greg-input'), $('birth-input')]) {
    input.min = isoDate(first)
    input.max = isoDate(last)
  }
}

function renderAll() {
  setDateLimits()
  $('this-year').textContent = formatYear(toDawn(TODAY, state.phase).year)
  renderHero()
  renderYear()
  renderConverter()
  renderBirthday()
}

for (const radio of document.querySelectorAll('input[name="phase"]')) {
  radio.addEventListener('change', () => {
    state.phase = Number(radio.value)
    document.documentElement.dataset.phase = state.phase
    // The two phases' ranges start on different days, so keep the converter's date inside the new one.
    const [first, last] = dayRange(state.phase)
    state.convertDay = Math.min(Math.max(state.convertDay, first), last)
    renderAll()
  })
}

$('year-prev').addEventListener('click', () => {
  state.gridYear--
  renderYear()
})
$('year-next').addEventListener('click', () => {
  state.gridYear++
  renderYear()
})
$('year-today').addEventListener('click', () => {
  state.gridYear = toDawn(TODAY, state.phase).startYear
  renderYear()
  // The button just hid itself; keep keyboard focus in the year controls.
  $('year-next').focus()
})

// Which dates the year grid shows: Dawn, Gregorian or both. Pure CSS switch.
for (const radio of document.querySelectorAll('input[name="show"]')) {
  radio.addEventListener('change', () => {
    $('year-grid').dataset.show = radio.value
    $('legend-greg').hidden = radio.value !== 'both'
  })
}

$('dawn-year').min = FIRST_START_YEAR - EPOCH_YEAR
$('dawn-year').max = LAST_START_YEAR - EPOCH_YEAR

$('greg-input').addEventListener('input', (e) => {
  const n = parseIso(e.target.value)
  if (!inRange(n)) {
    $('greg-out').innerHTML = rangeError()
    return
  }
  state.convertDay = n
  renderConverter()
})
for (const id of ['dawn-month', 'dawn-day', 'dawn-year']) $(id).addEventListener('input', readDawnForm)
$('birth-input').addEventListener('input', renderBirthday)
for (const form of document.querySelectorAll('form')) form.addEventListener('submit', (e) => e.preventDefault())

renderFirsts()
renderAll()
