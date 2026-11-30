# Code review: PB-101, the overview that waited for the browser

The overview was moved to the browser to look faster, and it became slower. Here is the reference approach, so you can compare it with yours.

## Why it happened

- A client component that fetches in `useEffect` paints its skeleton early. The first paint gets faster; the content gets later. LCP measures the largest content the reader came for, not the skeleton.
- Every wait in the browser is in a line: the HTML, the scripts, hydration, then the requests. A slow network and a slow CPU stretch each link of that line.
- A server component asks the API while it renders, over the short way between the server and the API, and sends HTML that already has the numbers.

## Why the reference fix is right

- The page awaits `loadOverview` on the server and hands the result to `OverviewView`, so the first HTML carries the notice, the indicators and the latest sales.
- Nothing else moves: the chart still loads in the browser behind a frame that keeps its room, and the API errors still reach the screen as the API's message.
- It was measured on both sides: LCP from about 3.8 s to about 1.5 s on the same throttling.

## Compare with your fix

- Did you keep the client loader and only start the requests earlier, or cache them? The numbers still wait for the scripts and the hydration.
- Did you read the data on the server and pass it as the initial state of the client loader, which fetches again in its effect? The page draws twice and still sends the two requests.
- Did you add `export const dynamic = 'force-static'` or a cache to the server's fetch? The overview depends on the day and on the goal saved in Settings: a cached page shows old numbers.
- Did you measure on `npm run dev`? Its numbers say nothing about the built site.
