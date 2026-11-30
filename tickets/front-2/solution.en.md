# Solution: Send the notice with the page

**Root cause.** `NoticeBar` fetches `/api/overview` in the browser to get the notice, and renders nothing until the answer comes. The page paints without it; when the notice lands at the top of the overview, every panel below moves down by its height. That move is the layout shift. The overview the server reads for the page already has the notice in it, so the fetch is a second request for something the page had.

## Step by step

1. **See it move.** `npm run preview`, DevTools → Rendering → **Layout Shift Regions**, network on Slow 4G, reload: the panels flash blue when the notice appears. Lighthouse in mobile mode says CLS about 0.07.
2. **Find what comes late.** In the network panel, a request to `/api/overview` starts after the scripts. `NoticeBar.tsx` sends it in a `useEffect` and returns `null` until it answers.
3. **Use what the page has.** `OverviewView` receives the overview read on the server, and `overview.notice` is the same notice. Render the bar only when there is one, with its text:

   ```tsx
   {overview.notice && <NoticeBar title={overview.notice.title} text={overview.notice.text} />}
   ```

4. **Make `NoticeBar` draw what it is given.** Back to `({ title, text }: { title: string; text: string })`, with no fetch and no state for the notice. The `dismissed` state stays: hiding with `visibility: hidden` keeps the room, so dismissing moves nothing either.
5. **Measure again.** The notice is in the first HTML (`curl -s localhost:5173/ | grep -o 'Quarter close'`), Layout Shift Regions shows nothing, and Lighthouse's CLS falls to about 0.005, the font.

The reference also adds a regression test, `web/components/overview/noticeRoom.test.tsx`: the notice is there in the first render, with no request to `/api/overview`, and dismissing it keeps its room.

Then run `npm test`, measure once more on `npm run preview`, and move the card to **In QA**.
