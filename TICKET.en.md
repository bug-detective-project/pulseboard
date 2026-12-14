# PB-107: "1 customers match" and dates in German on the Customers screen

| Field | Value |
| --- | --- |
| Project | PulseBoard (PB) |
| Issue type | Bug |
| Status | To Do |
| Priority | Low |
| Reporter | Elena Sokolova (IT lead) |
| Track | Front-end |
| Affects version | 1.0 |
| Component | Web (customers) |
| Labels | `customers`, `i18n` |
| Sprint | PB Sprint 21 |
| Created | Dec 15, 2026 09:00 |

## Description

Jonas, our new analyst, keeps his browser in German. On **Customers**, the **Last purchase** column shows dates like **10. Dez. 2026**, while the rest of PulseBoard writes **Dec 10, 2026**. PulseBoard is in American English for everyone; it should not change with the browser.

While looking at it I found two more things in the same place. A search that finds one customer says **1 customers match**, and a search that finds many writes the number without its comma: **1955 customers match**. The rest of the app writes 1,955.

## Steps to reproduce

1. Open **Customers** and search for `Saguaro Distillery`: the line under the table says "1 customers match".
2. Search for `a`: "1955 customers match".
3. Change the language of the browser: DevTools → ⋮ → **More tools** → **Sensors** → **Locale**, type `de-DE`, and reload. The **Last purchase** of Saguaro Distillery becomes "10. Dez. 2026".

## Expected result

- "1 customer matches "Saguaro Distillery"" and "1,955 customers match "a"".
- **Dec 10, 2026** in the **Last purchase** column, whatever the language of the browser.

## Actual result

- "1 customers match", "1955 customers match".
- "10. Dez. 2026" in a German browser.

## Acceptance criteria

- [ ] One match says "1 customer matches", many matches "N customers match", N with a comma for the thousands.
- [ ] The last purchase is written the American way ("Dec 10, 2026") in any browser language (QA uses a browser in German).
- [ ] The rest of the Customers screen does not change.

## Environment

- PulseBoard 1.0
- `PULSEBOARD_TODAY=2026-12-15`
- Chrome with the locale changed in DevTools → Sensors

## Activity

**Ruth Adeyemi** · Dec 15, 2026 09:20
> The overview gets "1 item" right. It is only this screen.
