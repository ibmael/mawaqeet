const RAD = Math.PI / 180;
export const KAABA = { latitude: 21.4225, longitude: 39.8262 };

interface Point {
  readonly latitude: number;
  readonly longitude: number;
}

/** Degrees clockwise from true north along the shortest path to the Kaaba. */
export function qiblaBearing({ latitude, longitude }: Point): number {
  const from = latitude * RAD;
  const to = KAABA.latitude * RAD;
  const across = (KAABA.longitude - longitude) * RAD;
  const angle = Math.atan2(Math.sin(across), Math.cos(from) * Math.tan(to) - Math.sin(from) * Math.cos(across));
  return (angle / RAD + 360) % 360;
}

export function kaabaDistanceKm({ latitude, longitude }: Point): number {
  const half = (degrees: number) => Math.sin((degrees * RAD) / 2) ** 2;
  const h = half(KAABA.latitude - latitude) + Math.cos(latitude * RAD) * Math.cos(KAABA.latitude * RAD) * half(KAABA.longitude - longitude);
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}

/** Signed turn from one heading to another, from -180 to 180; positive is right. */
export const turnBetween = (from: number, to: number): number => ((((to - from) % 360) + 540) % 360) - 180;

const DIRECTIONS = ['الشمال', 'الشمال الشرقي', 'الشرق', 'الجنوب الشرقي', 'الجنوب', 'الجنوب الغربي', 'الغرب', 'الشمال الغربي'];
export const directionName = (bearing: number): string => DIRECTIONS[Math.round(bearing / 45) % 8];
