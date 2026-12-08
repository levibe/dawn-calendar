<div align="center">

# The Dawn Calendar

A proposed calendar of 13 four-week months that starts each year at the March equinox and names its months after virtues.

**[Try it on the website](https://levibe.github.io/dawn-calendar/)** · [Read the proposal](#summary)

</div>

Proposal draft, December 8, 2026

## Summary

The Dawn Calendar is a proposed civil calendar designed around regularity, astronomical grounding and human values. It divides the year into 13 equal four-week months, groups the first 12 into four balanced quarters, and reserves the 13th for completion, reflection and renewal. It anchors each new year to the March equinox, names its months after virtues that recur across many traditions, and can be adopted gradually, alongside the Gregorian calendar, without breaking the shared seven-day week.

Its goal is not only to make time simpler to measure, but to give individual and collective life a more intentional rhythm.

- **Structure:** 13 four-week months, each running Monday to Sunday. 13 months × 28 days = 364 days, so every date falls on the same weekday every year: the 1st is always a Monday, the 28th always a Sunday.
- **Cadence:** four identical 12-week quarters, then Mindfulness, a 4-week month of close and renewal.
- **Year start:** the March equinox, judged by whether it falls before noon East Africa Time (UTC+3).
- **Months:** 13 virtue names whose initials run A to M, so a month's letter is its position.
- **Continuous-week model (default):** New Year is the Monday nearest the equinox day, and a leap week every 5–6 years keeps weekdays in step with the rest of the world.
- **Equinox-aligned model (alternative):** each year starts on the equinox day itself, with Year Day and Leap Day outside the week.
- **Year numbering:** open. A Dawn Era with a provisional 2028 epoch, or the Human Era (12026 HE).

## Motivation

Calendars are not only tools for measuring time. They are cultural institutions: they shape how we understand the year, organize shared work, celebrate, remember and begin again. The Gregorian calendar makes planning harder than it needs to be, ignores the seasons, and is culturally bound to a single empire: its New Year, month lengths and names all come from ancient Rome's gods, rulers and politics. This proposal addresses three problems, one practical, one planetary and one humanistic. Most calendar reforms address only the first.

**1. Practical: planning is needlessly irregular.** Months run 28 to 31 days, weekdays shift every year, and quarters differ in length. Every recurring event has to be re-checked against a new calendar each year, and month-over-month comparisons are skewed by uneven day and weekend counts.

**2. Planetary: the year starts at no cosmic marker.** January 1 falls about ten days after the December solstice: midwinter in the north, where the calendar was made. It marks no astronomical event; it became New Year because Roman consuls took office that day. The March equinox is a true turning point: the moment the Sun crosses the celestial equator heading north, when day and night are roughly equal across much of Earth. Many cultures have begun their year there or in early spring: Persian Nowruz, the Babylonian and biblical month of Nisan, the early Roman year, and England's legal year until 1752.

**3. Humanistic: the names are culturally bounded.** Gregorian months honour Roman gods (Janus, Mars, Juno) and rulers (Julius, Augustus), and others are mislabelled numbers (September is the 9th month, not the 7th). A calendar meant for everyone should carry names inspired by values that recur across many cultural and philosophical traditions.

## Design principles

Six principles guide the decisions that follow and make their trade-offs explicit.

| Principle | Meaning |
| --- | --- |
| Regularity | Repeating periods have predictable lengths and structures. |
| Astronomical grounding | The year stays tied to an observable planetary cycle. |
| Continuity | Reform keeps useful and meaningful conventions where it can, above all the seven-day week. |
| Inclusivity | Symbols and language aim to speak across cultures and traditions. |
| Intentionality | The shape of the year supports flourishing, reflection and renewal. |
| Adoptability | The calendar is useful before everyone uses it. |

The principles sometimes pull against each other. A leap week instead of days outside the week puts continuity ahead of exact equinox alignment; a fixed reference time zone puts regularity ahead of local solar time; the provisional English month names put inclusivity of meaning ahead of inclusivity of language.

## Design overview

A year is 52 weeks grouped into 13 identical months, with any extra days at the very end, just before the next equinox.

| Unit | Length | Notes |
| --- | --- | --- |
| Week | 7 days | Monday to Sunday, unchanged |
| Month | 28 days (4 weeks) | Every month starts on Monday and ends on Sunday |
| Quarter | 12 weeks (3 months) | Months 1–12 form four quarters |
| Closing month | 4 weeks (5 in leap-week years) | Month 13, for year-end close and renewal |
| Year | 364 days + extra days | Leap week (continuous week) or Year Day and Leap Day (equinox aligned) |

### Equinox day

The year is anchored to the March equinox, an instant that can fall on March 19, 20 or 21 depending on the year and time zone. The calendar turns that instant into a date with one rule:

1. Take the moment of the March equinox in East Africa Time (UTC+3).
2. If it falls before noon, that date is the **equinox day**.
3. If it falls at or after noon, the next date is the equinox day.

This is the only place the reference time is used; every other date is counted from New Year. Iran's Solar Hijri calendar uses the same noon rule, with its own meridian.

### Why East Africa

A global calendar needs one shared reference for turning an astronomical instant into a civil date. East Africa is a meaningful one: it spans the equator and holds some of the most important evidence of early human evolution, so the reference points to our shared origins rather than to one empire or culture.

The calendar uses East Africa Time, the fixed offset UTC+3, for compatibility with existing timekeeping. It decides only the date of the equinox and changes nothing about local time anywhere. A wider reform could revisit the reference meridian itself: UTC+3 runs about 35 minutes ahead of the Sun in Kenya, and local solar time near Lake Turkana, one of the richest sites of early human fossils, would make noon the moment the Sun is highest there ([see Open questions](#open-questions)).

## Months

The 13 months are named after virtues whose initials run A to M, so each month's letter is also its position and a date can be written as `C14` (Curiosity 14). The names below are provisional.

| # | Name | Virtue group | Alternates |
| --- | --- | --- | --- |
| 1 | Aspiration | Transcendence | Awe |
| 2 | Bravery | Courage | Boldness |
| 3 | Curiosity | Wisdom | Creativity |
| 4 | Dignity | Justice |  |
| 5 | Empathy | Humanity |  |
| 6 | Forgiveness | Temperance | Forbearance |
| 7 | Gratitude | Transcendence | Grace |
| 8 | Honesty | Courage | Humility (adds a third Temperance month) |
| 9 | Insight | Wisdom | Ingenuity |
| 10 | Justice | Justice |  |
| 11 | Kindness | Humanity |  |
| 12 | Love | Humanity | Lucidity (a Wisdom month) |
| 13 | Mindfulness | Temperance | Mercy, Moderation |

### Naming rules

- **Initials A to M:** alphabetical order equals calendar order, and no two months share a first letter.
- **Unique abbreviations:** the three-letter forms (Asp, Bra, Cur…) clash with no Gregorian month or weekday abbreviation.
- **Spread across a cross-cultural framework:** each month belongs to one of the six virtue groups of the [VIA Classification of Character Strengths and Virtues](https://www.viacharacter.org/character-strengths), published by psychologists Christopher Peterson and Martin Seligman in 2004 (VIA originally stood for Values in Action): Wisdom, Courage, Humanity, Justice, Temperance and Transcendence. Its authors found these six recurring across Confucian, Taoist, Buddhist, Hindu, Greek, Jewish, Christian and Islamic thought, so the groups spread the names over virtues many cultures share and keep any one kind from crowding out the rest. A field study found broad agreement on VIA's strengths among Kenyan Maasai, Inughuit in northern Greenland and US students ([Biswas-Diener, 2006](https://doi.org/10.1007/s10902-005-3646-8)). The groups guide the spread, not the wording: Aspiration, Dignity, Empathy and Mindfulness stand in for VIA's hope, fairness, social intelligence and self-regulation.
- **Spaced through the year:** every group appears twice, and Humanity three times. Months 1–5 and 7–11 repeat the same group order, so each pair sits half a year apart, and Temperance closes each half: Forgiveness ends the first, Mindfulness the second. Kindness and Love are the only neighbouring months that share a group.
- **Complementary pairs:** Aspiration looks forward and Gratitude looks back; Curiosity looks outward and Insight inward; Dignity and Justice cover the respect owed to each person and the fairness owed to all.
- **No people, gods, nations or hemispheres:** nothing in the names depends on one culture or one season.

The A–M pattern only holds in English. Other languages can either use the English names as proper names, as most languages do with the Latin-based Gregorian names, or translate them and lose the letter pattern.

### Alternative set: the cosmic story

A second candidate set names the months after the history of the universe, in chronological order, so the story itself carries the order. Each month is one distinct chapter, ending in a future awakening that matches the proposed epoch, the arrival of artificial general intelligence (AGI).

| # | Name | Chapter |
| --- | --- | --- |
| 1 | Light | The Big Bang: the universe begins as pure energy |
| 2 | Space | The universe expands |
| 3 | Star | The first stars ignite and forge the elements |
| 4 | Earth | Our planet forms with the Sun |
| 5 | Ocean | Water covers the planet |
| 6 | Land | The first continents rise |
| 7 | Cell | Life begins |
| 8 | Wild | Animal life spreads |
| 9 | Forest | Plants cover the land |
| 10 | Fire | Humanity masters fire |
| 11 | Word | Language and story |
| 12 | Mind | The awakening of intelligence |
| 13 | Spirit | What lies beyond it; the closing month |

Each quarter is one chapter: the cosmos (Light, Space, Star), the planet (Earth, Ocean, Land), life (Cell, Wild, Forest) and humanity (Fire, Word, Mind), with Spirit closing the year. The names are short, concrete, shared by every culture and hemisphere-neutral. They give up the A–M letter order: L, F and W each start two months and S starts three, so dates use full names. Land comes before Cell because the oldest traces of continental crust, about 4.4 billion years old, predate the earliest evidence of life.

## Quarters and the closing month

The year's 52 regular weeks divide into four 12-week quarters, 48 weeks in all, and a closing month of 4 weeks. Strictly, these are quarters of the year before its closing month, not of the whole year. The first 12 months are four cycles of activity; the 13th, Mindfulness, is a period of completion, reflection and preparation.

| Period | Months | Length |
| --- | --- | --- |
| Q1 | Aspiration, Bravery, Curiosity | 12 weeks |
| Q2 | Dignity, Empathy, Forgiveness | 12 weeks |
| Q3 | Gratitude, Honesty, Insight | 12 weeks |
| Q4 | Justice, Kindness, Love | 12 weeks |
| Close | Mindfulness, plus any extra days | 4 weeks (5 in leap-week years) |

- **Same weekday every year:** a date's weekday never changes, so recurring meetings, payroll and holidays are set once. Day 1 is always a Monday and day 28 always a Sunday.
- **Directly comparable periods:** every month has 20 weekdays and 8 weekend days, and every quarter has the same count.
- **A built-in close:** year-end wrap-up, next-year planning and time off get a dedicated month instead of competing with December holidays.
- **Familiar fiscal timing:** the year ends in mid-March, close to fiscal years that already end on March 31 (including Canada's federal government, the UK, India and Japan).

### Financial reporting

Business continues during Mindfulness, so its revenue and costs still need a home in the books. The civil calendar doesn't dictate how organizations report; several models fit it.

| Reporting model | Structure | Benefit |
| --- | --- | --- |
| Quarters plus annual close | 12-12-12-12-4 weeks | Quarters line up with calendar months |
| Traditional fiscal quarters | 13-13-13-13 weeks | Equal financial quarters, cutting across months |
| Monthly reporting | 13 four-week periods | Every regular period identical |

The leap week needs a convention too. On the calendar it is Mindfulness 29–35; in the books it can be reported on its own or folded into the year-end close.

|  | Separate leap week | Combined closing period |
| --- | --- | --- |
| Monthly reporting periods | 13 | 13 |
| Extra reporting period | 1 (7 days) | None |
| Mindfulness reporting period | Always 28 days | 35 days in leap-week years |
| Monthly comparability | Exact | Final period needs adjusting |

The proposed convention:

- Each monthly reporting period covers days 1–28 of its month, so all thirteen are four weeks long.
- The leap week belongs to the fiscal year but to no monthly reporting period.
- Annual statements include every day of the year.
- Comparable metrics disclose the effect of the extra week, as retailers do in 53-week years.

Organizations may still combine the leap week with Mindfulness for year-end reporting.

## Two models

Thirteen 4-week months make 364 days, about 1¼ days short of a solar year. No calendar can then keep all three of an unbroken seven-day week, a year that starts on the equinox day, and a permanent weekday for every date, so the proposal offers two models that share every other rule and give up different things.

- **Continuous week** (the default) keeps the unbroken week and fixed weekdays, and lets New Year land up to 3 days from the equinox day.
- **Equinox aligned** keeps fixed weekdays and the exact equinox day, and adds days that sit outside the week.

The continuous-week model works on its own: it can run alongside the Gregorian calendar today and can remain the standard permanently. The equinox-aligned model is an option, not a required next step, for a world that has adopted the calendar broadly and wants exact alignment.

|  | Continuous week | Equinox aligned |
| --- | --- | --- |
| New Year | Monday nearest the equinox day | The equinox day |
| Common year | 364 days | 365 days (364 + Year Day) |
| Long year | 371 days (leap week) | 366 days (+ Leap Day) |
| Frequency | Every 5–6 years, about 71 per 400 years | Usually every 4 years, sometimes 5 |
| Weekdays | Stay in sync with the Gregorian week | Year Day and Leap Day sit outside the week |
| Distance from equinox day | Up to 3 days | Same day |

### Continuous week: leap week

- New Year is the Monday nearest the equinox day. A week has an odd number of days, so there is never a tie, and that Monday is always within 3 days of the equinox day.
- When the next New Year is 53 weeks away, the year gets a leap week: Mindfulness runs to day 35.
- Nothing outside the week is ever added, so a Monday in this calendar is a Monday everywhere.
- The same mechanism already runs in ISO 8601 week-numbering years and in retail 4-5-4 fiscal calendars.

### Equinox aligned: Year Day and Leap Day

- New Year is the equinox day itself.
- **Year Day** is the last day of every year: it follows Mindfulness 28, or Leap Day in a long year. It belongs to no month and no week.
- **Leap Day** comes before Year Day in years when the next equinox day is 366 days away. It also sits outside the week.
- Because leap days follow the observed equinox, they arrive usually every 4 years and occasionally every 5, about 8 every 33 years, as in Iran's Solar Hijri calendar.

### Switching models

If the calendar ever moves to equinox alignment, switch in a year whose equinox day is a Monday, which comes every 5 to 11 years (2028, 2039, 2045, 2050…). The continuous-week New Year is then the equinox day itself, so both models agree: no in-between days, no shortened month, and the week stays in step with the rest of the world until the first day outside the week. From then on, each Year Day and Leap Day moves the calendar's weekdays against the world's.

### Acceptance

New calendars tend to arrive with turning points: the French Republican calendar came with a revolution, and the Islamic calendar's year count was set about 16 years after the Hijra it starts from. The Dawn Calendar could mark such a turning point, a new dawn: the arrival of artificial general intelligence, overcoming the polycrisis (climate, political and social crises at once), a new economic system, or all of the above. But it doesn't depend on one. The name Dawn stands for beginnings, possibility and renewal, and acceptance is unlikely to come quickly: the continuous-week model lets support build without breaking the week, and the equinox-aligned model waits, if it comes at all, until that support is broad.

## Prior art

Every part of this design has been used or proposed before; what is new is the combination.

| Calendar | Year starts | Structure | Status |
| --- | --- | --- | --- |
| International Fixed Calendar (Moses Cotsworth, 1902) | January 1 | 13 × 28 days, Year Day, leap day after June 28 | Used internally by Kodak, 1928–1989 |
| Positivist calendar (Auguste Comte, 1849) | January 1 | 13 × 28 days, months named for historical figures | Never adopted |
| Solar Hijri | March equinox, noon rule | 6 × 31, 5 × 30, last month 29 or 30 days; leap years follow the observed equinox | Civil calendar of Iran |
| Baháʼí calendar | March equinox | 19 × 19 days plus 4 or 5 extra days; months named for divine attributes | Used by the Baháʼí community |
| Indian National Calendar | Near the March equinox | 12 months named for star groups | Official in India alongside Gregorian |
| French Republican calendar | September equinox | 12 × 30 days plus 5–6 festival days; nature names | Used 1793–1805 |
| [Hanke-Henry Permanent Calendar](https://en.wikipedia.org/wiki/Hanke%E2%80%93Henry_Permanent_Calendar) (2011) | January 1 | 30-30-31-day quarters, leap week every 5–6 years | Proposal, not adopted |
| [Symmetry454](https://en.wikipedia.org/wiki/Symmetry454) (Irv Bromberg, 2004) | January 1 | 4-5-4-week quarters, leap week on a 293-year cycle | Proposal, not adopted |
| ISO 8601 week dates | Monday near January 1 | 52- or 53-week years | Widely used in business |
| Retail 4-5-4 calendar | Varies by company | 52- or 53-week fiscal years | Widely used in retail |

**What this proposal takes:** 13 equal months from Cotsworth and Comte; the equinox start and noon rule from the Solar Hijri calendar; virtue names in the spirit of the Baháʼí and Zoroastrian-derived Persian months; and the leap week from ISO weeks, Hanke-Henry and Symmetry454.

## Trade-offs and known objections

The largest risk is the equinox-aligned model: days outside the week, like Year Day and Leap Day, are the objection that stalled fixed-calendar reform at both the League of Nations in the 1930s and the United Nations in 1955. The rest are costs of switching or of the design choices above.

- **Days outside the week (equinox aligned).** Year Day and Leap Day shift the traditional seven-day cycle, so sabbaths would move against the calendar. The continuous-week model avoids the problem entirely, which is why it is the default.
- **Leap years need astronomy.** Because both models follow the observed equinox, future long years come from astronomical tables, not a simple arithmetic rule. Predictions are reliable for centuries, with one catch: in rare years the equinox falls within minutes of the noon cutoff (in 2025, about 90 seconds after it), and in the continuous-week model that moves New Year by a whole week. The calendar therefore needs one agreed source of equinox times, with each New Year fixed well in advance. Far-future predictions also blur as Earth's rotation varies.
- **Monthly payments.** Rent, salaries and subscriptions priced per month become 13 payments a year, and in leap-week years Mindfulness runs 35 days, so monthly contracts need a rule for the longer month. Leap-week years also make year-over-year totals about 2% larger, as 53-week years do in retail calendars.
- **Running two calendars.** While both calendars are in use, contracts, software and holidays must convert between systems, and every user carries that cost until adoption is broad.
- **13 does not divide.** Months cannot be grouped into halves or thirds; the 26-week half-year falls in the middle of Gratitude, close to the September equinox.
- **A northern New Year.** The March equinox opens spring in the north but autumn in the south. The month names are hemisphere-neutral; the year's starting season is not.
- **Rare dates.** Days 29–35 of Mindfulness exist only in leap-week years, and Leap Day only in equinox-aligned long years, so anniversaries on those days recur every 4–6 years, as February 29 does today.
- **Fixed weekdays for everyone.** Birthdays and holidays fall on the same weekday forever, which helps planning but means a holiday that lands mid-week stays mid-week.
- **English-only letter order.** The A–M pattern breaks in translation ([see Months](#months)).

## Open questions

- [ ] **Standard model.** Keep the continuous week permanently, or move to equinox alignment once adoption is broad.
- [ ] **Epoch and year numbering.** The calendar's structure is independent of this choice. The proposed Dawn Era marks the emergence of artificial general intelligence (AGI) as a transformative moment in human history. Since its significance and timing may only become clear in retrospect, the epoch would be formally set once there is enough historical perspective. Provisional, for the demonstration: year 0 begins at the March equinox of 2028. A year's number is the Gregorian year it begins in minus 2028, so the year beginning in March 2027 is −1, and years count up toward the epoch. 2028 sits at the early end of current AGI forecasts, which cluster around 2028–2033, and its equinox day is a Monday, so year 0 starts on the same day under both models. Proposed labels: years from the epoch on are DE (Dawn Era), starting at 0 DE; earlier years are PD (Pre-Dawn), counted back, so −1 is written 1 PD. Signed numbers remain the machine format. Alternative epochs: Ray Kurzweil's AGI date, 2029, or his predicted singularity, 2045 (the year beginning in March 2027 would be −18); a lasting global peace, such as one following a third world war; or humanity overcoming the polycrisis, including a new system of economic and social organization. Simpler options: the Human Era, or Holocene Era (the Gregorian year a Dawn year begins in, plus 10,000, so the year beginning in March 2026 is 12026 HE), which places the present within about twelve thousand years of farming and settled life; or year 1 at adoption. The website can show years in the Dawn or Human Era. A Common Era label doesn't fit: each Dawn year spans two Gregorian years, so no single Gregorian number names it. An event-based epoch would be fixed once the event happens, as the Islamic calendar's epoch was set about 16 years after the Hijra.
- [ ] **Reference meridian.** Keep East Africa Time (UTC+3), or, as part of a wider reform, switch to local solar time on a chosen line of longitude, so that noon is when the Sun is highest: 37.5°E (exactly UTC+2:30) or Lake Turkana, about 36°E (UTC+2:24). Australia, home to one of the oldest living cultures, is another symbolic candidate.
- [ ] **Final month names.** Settle the provisional list and alternates, weighing shorter names (Awe for Aspiration), or adopt the cosmic-story set instead.

## Appendix: Gregorian equivalents

The dates below assume New Year on March 20. In the continuous-week model the real New Year is a Monday between March 17 and March 24 this century, so each year's dates run up to 3 days earlier or 4 days later.

| # | Month | Gregorian dates (approximate) | Falls in this month |
| --- | --- | --- | --- |
| 1 | Aspiration | Mar 20 – Apr 16 | March equinox |
| 2 | Bravery | Apr 17 – May 14 |  |
| 3 | Curiosity | May 15 – Jun 11 |  |
| 4 | Dignity | Jun 12 – Jul 9 | June solstice |
| 5 | Empathy | Jul 10 – Aug 6 |  |
| 6 | Forgiveness | Aug 7 – Sep 3 |  |
| 7 | Gratitude | Sep 4 – Oct 1 | September equinox |
| 8 | Honesty | Oct 2 – Oct 29 |  |
| 9 | Insight | Oct 30 – Nov 26 |  |
| 10 | Justice | Nov 27 – Dec 24 | December solstice |
| 11 | Kindness | Dec 25 – Jan 21 | Gregorian New Year |
| 12 | Love | Jan 22 – Feb 18 |  |
| 13 | Mindfulness | Feb 19 – Mar 18 | Gregorian leap day (Feb 29) |

A leap week (continuous week) or Year Day and Leap Day (equinox aligned) fill the days between Mindfulness 28 and the next New Year.

## License

The proposal text is licensed under [CC BY 4.0](LICENSE-CC-BY-4.0). The website code is licensed under the [MIT License](LICENSE).
