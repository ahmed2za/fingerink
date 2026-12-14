const two = (n: number) => String(n).padStart(2, "0");

export function pngName(d: Date): string {
  const day = `${d.getFullYear()}${two(d.getMonth() + 1)}${two(d.getDate())}`;
  const time = `${two(d.getHours())}${two(d.getMinutes())}${two(d.getSeconds())}`;
  return `fingerink-${day}-${time}.png`;
}
