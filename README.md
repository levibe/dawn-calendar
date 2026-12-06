# The Dawn Calendar Proposal

December 6, 2026 · [@levibe](https://github.com/levibe)

## Summary

The Dawn Calendar divides the year into 13 months of exactly 4 weeks, starts each year at the March equinox, and names its months after virtues. It is adopted in two phases: first as an opt-in calendar that runs alongside the Gregorian calendar, then, once widely adopted, as a fully fixed civil calendar. The name evokes sunrise at the equinox, a new era for intelligence, and the cosmic dawn, when the universe's first stars formed.

- **Structure:** every month is exactly 4 weeks, running Monday to Sunday. 13 months × 28 days = 364 days, so every date falls on the same weekday every year: the 1st is always a Monday, the 28th always a Sunday.
- **Year start:** the March equinox, judged by whether it falls before noon East Africa Time (UTC+3).
- **Months:** 13 virtue names whose initials run A to M, so a month's letter is its position.
- **Cadence:** four identical 12-week quarters, then a 4-week rest and close month.
- **Phase 1 (alongside Gregorian):** a leap week every 5–6 years keeps weekdays in sync with the rest of the world.
- **Phase 2 (after adoption):** Year Day and Leap Day sit outside the week, so the year can start on the equinox itself.

## Motivation

The Gregorian calendar makes planning harder than it needs to be, ignores the seasons, and is culturally bound to a single empire: its New Year, month lengths and names all come from ancient Rome's gods, rulers and politics. This proposal addresses three problems.

**1. Planning is needlessly irregular.** Months run 28 to 31 days, weekdays shift every year, and quarters differ in length. Every recurring event has to be re-checked against a new calendar each year, and month-over-month comparisons are skewed by uneven day and weekend counts.

**2. The year starts in midwinter, at no cosmic marker.** January 1 falls about ten days after the December solstice and marks no astronomical event; it became New Year because Roman consuls took office that day. The March equinox is a true turning point, when day and night are equal everywhere on Earth. Many cultures have begun their year there or in early spring: Persian Nowruz, the Babylonian and biblical month of Nisan, the early Roman year, and England's legal year until 1752.

**3. The names are culturally bounded.** Gregorian months honour Roman gods (Janus, Mars, Juno) and rulers (Julius, Augustus), and others are mislabelled numbers (September is the 9th month, not the 7th). A calendar meant for everyone should carry names everyone can share.

## Design overview

A year is 52 weeks grouped into 13 identical months, with any extra days at the very end, just before the next equinox.

| Unit | Length | Notes |
| --- | --- | --- |
| Week | 7 days | Monday to Sunday, unchanged |
| Month | 28 days (4 weeks) | Every month starts on Monday and ends on Sunday |
| Quarter | 12 weeks (3 months) | Months 1–12 form four quarters |
| Rest month | 4 weeks (5 in leap-week years) | Month 13, for year-end close and rest |
| Year | 364 days + intercalation | Leap week (Phase 1) or Year Day and Leap Day (Phase 2) |

### Equinox day

The year is anchored to the March equinox, an instant that can fall on March 19, 20 or 21 depending on the year and time zone. The calendar turns that instant into a date with one rule:

1. Take the moment of the March equinox in East Africa Time (UTC+3).
2. If it falls before noon, that date is the **equinox day**.
3. If it falls at or after noon, the next date is the equinox day.

This is the only place the reference time is used; every other date is counted from New Year. Iran's Solar Hijri calendar uses the same noon rule, with its own meridian.

### Why East Africa

The equator crosses Kenya, so the reference belongs to neither hemisphere. Every human lineage traces back to Africa, and East Africa holds some of the oldest evidence of our origins, making it common ground for a calendar meant for everyone. Phase 2 reviews whether to keep the civil offset (UTC+3), which runs about 35 minutes ahead of the Sun in Kenya, or switch to local solar time, so that noon is the moment the Sun is highest there ([see Open questions](#open-questions)).

## Months

The 13 months are named after virtues whose initials run A to M, so each month's letter is also its position and a date can be written as `C14` (Curiosity 14). The names below are provisional.

| # | Name | Category | Alternates |
| --- | --- | --- | --- |
| 1 | Aspiration | Transcendence | Awe |
| 2 | Bravery | Courage | Boldness |
| 3 | Curiosity | Wisdom | Creativity |
| 4 | Duty | Justice |  |
| 5 | Empathy | Humanity |  |
| 6 | Forgiveness | Temperance | Forbearance |
| 7 | Gratitude | Transcendence | Grace |
| 8 | Honesty | Courage |  |
| 9 | Insight | Wisdom | Ingenuity |
| 10 | Justice | Justice |  |
| 11 | Kindness | Humanity |  |
| 12 | Learning | Wisdom | Love (adds a third Humanity month) |
| 13 | Modesty | Temperance | Moderation, Mercy |

### Naming rules

- **Initials A to M:** alphabetical order equals calendar order, and no two months share a first letter.
- **Unique abbreviations:** the three-letter forms (Asp, Bra, Cur…) clash with no Gregorian month or weekday abbreviation.
- **Spread across a cross-cultural framework:** categories follow the six virtue groups of the VIA Classification (Peterson & Seligman, 2004), drawn from traditions worldwide.
- **Spaced through the year:** months 1–6 and 7–12 repeat the same category order, so each pair sits half a year apart, and no category falls in neighbouring months. Wisdom takes the 13th slot.
- **Complementary pairs:** Aspiration looks forward and Gratitude looks back; Curiosity looks outward and Insight inward; Duty and Justice cover obligations to people close by and to everyone.
- **No people, gods, nations or hemispheres:** nothing in the names depends on one culture or one season.

The A–M pattern only holds in English. Other languages can either use the English names as proper names, as most languages do with the Latin-based Gregorian names, or translate them and lose the letter pattern.

## Weeks, quarters and the rest month

Months 1–12 form four identical 12-week quarters, and month 13 is set aside for year-end close and rest.

| Period | Months | Length |
| --- | --- | --- |
| Q1 | Aspiration, Bravery, Curiosity | 12 weeks |
| Q2 | Duty, Empathy, Forgiveness | 12 weeks |
| Q3 | Gratitude, Honesty, Insight | 12 weeks |
| Q4 | Justice, Kindness, Learning | 12 weeks |
| Rest | Modesty, plus any intercalary days | 4 weeks (5 in Phase 1 leap-week years) |

- **Same weekday every year:** a date's weekday never changes, so recurring meetings, payroll and holidays are set once. Day 1 is always a Monday and day 28 always a Sunday.
- **Directly comparable periods:** every month has 20 weekdays and 8 weekend days, and every quarter has the same count.
- **A built-in close:** planning, audits and time off get a dedicated month instead of competing with December holidays.
- **Familiar fiscal timing:** the year ends in mid-March, close to fiscal years that already end on March 31 (including Canada's federal government, the UK, India and Japan).

Business continues during the rest month, so its revenue and costs still need a home in the books: either a fifth reporting period or a 16-week Q4 ([see Open questions](#open-questions)).

## Adoption phases

Phase 1 keeps the calendar in step with the world's seven-day week while it runs alongside the Gregorian calendar; Phase 2 drops that constraint once the calendar is the civil standard, and starts each year on the equinox itself.

|  | Phase 1: alongside Gregorian | Phase 2: after adoption |
| --- | --- | --- |
| New Year | Monday nearest the equinox day | The equinox day |
| Common year | 364 days | 365 days (364 + Year Day) |
| Long year | 371 days (leap week) | 366 days (+ Leap Day) |
| Frequency | Every 5–6 years, about 71 per 400 years | Usually every 4 years, sometimes 5 |
| Weekdays | Stay in sync with the Gregorian week | Year Day and Leap Day sit outside the week |
| Distance from equinox | Up to 3 days | Same day |

### Phase 1: leap week

- New Year is the Monday nearest the equinox day. A week has an odd number of days, so there is never a tie, and that Monday is always within 3 days of the equinox.
- When the next New Year is 53 weeks away, the year gets a leap week: Modesty runs to day 35.
- Nothing outside the week is ever added, so a Monday in this calendar is a Monday everywhere.
- The same mechanism already runs in ISO 8601 week-numbering years and in retail 4-5-4 fiscal calendars.

### Phase 2: Year Day and Leap Day

- New Year is the equinox day itself.
- **Year Day** follows Modesty 28 every year. It belongs to no month and no week.
- **Leap Day** comes before Year Day in years when the next equinox day is 366 days away. It also sits outside the week.
- Because leap days follow the observed equinox, they arrive usually every 4 years and occasionally every 5, about 8 every 33 years, as in Iran's Solar Hijri calendar.

### Transition

Phase 1 New Year is always within 3 days of the equinox, so the switch needs no shortened month. In the final Phase 1 year, choose a year where the next equinox day falls 1–3 days after the Monday that would otherwise start the next year. Those 1–3 days are added as transition days at the end of Modesty, and the next year begins on the equinox day under Phase 2 rules.

## Prior art

Every part of this design has been used or proposed before; what is new is the combination.

| Calendar | Year starts | Structure | Status |
| --- | --- | --- | --- |
| International Fixed Calendar (Moses Cotsworth, 1902) | January 1 | 13 × 28 days, Year Day, leap day after June 28 | Used internally by Kodak, 1928–1989 |
| Positivist calendar (Auguste Comte, 1849) | January 1 | 13 × 28 days, months named for historical figures | Never adopted |
| Solar Hijri | March equinox, noon rule | 6 × 31, 5 × 30, last month 29 or 30 days; leap years follow the observed equinox | Civil calendar of Iran |
| Baháʼí calendar | March equinox | 19 × 19 days plus intercalary days; months named for divine attributes | Used by the Baháʼí community |
| Indian National Calendar | Near the March equinox | 12 months named for star groups | Official in India alongside Gregorian |
| French Republican calendar | September equinox | 12 × 30 days plus 5–6 festival days; nature names | Used 1793–1805 |
| [Hanke-Henry Permanent Calendar](https://en.wikipedia.org/wiki/Hanke%E2%80%93Henry_Permanent_Calendar) (2011) | January 1 | 30-30-31-day quarters, leap week every 5–6 years | Proposal, not adopted |
| [Symmetry454](https://en.wikipedia.org/wiki/Symmetry454) (Irv Bromberg, 2004) | January 1 | 4-5-4-week quarters, leap week on a 293-year cycle | Proposal, not adopted |
| ISO 8601 week dates | Monday near January 1 | 52- or 53-week years | Widely used in business |
| Retail 4-5-4 calendar | Varies by company | 52- or 53-week fiscal years | Widely used in retail |

**What this proposal takes:** 13 equal months from Cotsworth and Comte; the equinox start and noon rule from the Solar Hijri calendar; virtue names in the spirit of the Baháʼí and Zoroastrian-derived Persian months; and the leap week from ISO weeks, Hanke-Henry and Symmetry454.

## Trade-offs and known objections

The largest risk is Phase 2: blank days outside the week are the objection that ended every previous fixed-calendar reform. The rest are costs of switching or of the design choices above.

- **The continuous week (Phase 2).** Year Day and Leap Day shift the traditional seven-day cycle, so sabbaths would move against the calendar. Religious objections to this stopped the League of Nations reform effort in the 1930s. Phase 1 avoids the problem entirely; Phase 2 needs broad acceptance or a decision to stay on the leap week.
- **Leap years need astronomy.** Because both phases follow the observed equinox, future long years come from astronomical tables, not a simple arithmetic rule. Predictions are reliable for centuries but blur in the far future as Earth's rotation varies.
- **Running two calendars.** During Phase 1, contracts, software and holidays must convert between systems, and every user carries that cost until adoption is broad.
- **13 does not divide.** Months cannot be grouped into halves or thirds; the 26-week half-year falls in the middle of Gratitude, close to the September equinox.
- **A northern New Year.** The March equinox opens spring in the north but autumn in the south. The month names are hemisphere-neutral; the year's starting season is not.
- **Rare dates.** Days 29–35 of Modesty exist only in Phase 1 leap-week years, and Leap Day only in Phase 2 long years, so anniversaries on those days recur every 4–6 years, as February 29 does today.
- **Fixed weekdays for everyone.** Birthdays and holidays fall on the same weekday forever, which helps planning but means a holiday that lands mid-week stays mid-week.
- **English-only letter order.** The A–M pattern breaks in translation ([see Months](#months)).

## Open questions

- [ ] **Epoch and year numbering.** Provisional: year 0 begins at the March equinox of 2045, Ray Kurzweil's predicted year for the technological singularity. A year's number is the Gregorian year it begins in minus 2045, so the year beginning in March 2027 is −18, and years count up toward the epoch. 2045 is chosen for its long-standing precedent and can be revisited later; current AGI forecasts cluster earlier, around 2028–2033. Still to decide: how to write years before year 0. Alternatives: Kurzweil's AGI date, 2029, a more measurable milestone (the year beginning in March 2027 would be −2); the Holocene Era (Gregorian year + 10,000); or year 1 at adoption.
- [ ] **Phase 2 reference meridian.** Keep East Africa Time (UTC+3), or switch to local solar time on a chosen line of longitude, so that noon is when the Sun is highest: 37.5°E (exactly UTC+2:30) or Lake Turkana, about 36°E (UTC+2:24). Australia, home to one of the oldest living cultures, is another symbolic candidate.
- [ ] **Final month names.** Settle the provisional list and alternates, weighing shorter names (Awe for Aspiration) and seasonal hooks (Love in month 12, which includes February 14).
- [ ] **Rest-month accounting.** Report month 13 as a fifth period, or fold it into a 16-week Q4.
- [ ] **Phase 2 trigger.** Define the level of adoption that starts the transition, and whether Phase 2 proceeds if objections to the broken week persist.

## Appendix: Gregorian equivalents

The dates below assume New Year on March 20. In Phase 1 the real New Year is a Monday within 3 days of the equinox, so each year's dates shift by up to 3 days either way.

| # | Month | Gregorian dates (approximate) | Falls in this month |
| --- | --- | --- | --- |
| 1 | Aspiration | Mar 20 – Apr 16 | March equinox |
| 2 | Bravery | Apr 17 – May 14 |  |
| 3 | Curiosity | May 15 – Jun 11 |  |
| 4 | Duty | Jun 12 – Jul 9 | June solstice |
| 5 | Empathy | Jul 10 – Aug 6 |  |
| 6 | Forgiveness | Aug 7 – Sep 3 |  |
| 7 | Gratitude | Sep 4 – Oct 1 | September equinox |
| 8 | Honesty | Oct 2 – Oct 29 |  |
| 9 | Insight | Oct 30 – Nov 26 |  |
| 10 | Justice | Nov 27 – Dec 24 | December solstice |
| 11 | Kindness | Dec 25 – Jan 21 | Gregorian New Year |
| 12 | Learning | Jan 22 – Feb 18 |  |
| 13 | Modesty | Feb 19 – Mar 18 | Gregorian leap day (Feb 29) |

Year Day and Leap Day (Phase 2) or a leap week (Phase 1) fill the days between Modesty 28 and the next New Year.
