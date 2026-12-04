export function vwToPx(vw: number): number {
  return (vw * window.innerWidth) / 100;
}
export function vhToPx(vh: number): number {
  return (vh * window.innerHeight) / 100;
}
