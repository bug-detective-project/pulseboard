/** While the server reads the API: the shapes of the overview, the same size as the real panels. */
export default function Loading() {
  return (
    <div aria-busy="true" aria-label="Loading" className="grid animate-pulse gap-4">
      <div className="h-[52px] max-w-sm rounded-panel bg-raised" />
      <div className="grid h-[132px] grid-cols-4 gap-px rounded-panel bg-raised max-lg:h-[264px] max-lg:grid-cols-2" />
      <div className="h-[340px] rounded-panel bg-raised" />
    </div>
  );
}
