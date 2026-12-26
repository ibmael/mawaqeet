export interface Place {
  readonly id: string;
  readonly name: string;
  readonly latitude: number;
  readonly longitude: number;
  readonly timeZone: string;
}

export const CITIES: readonly Place[] = [
  { id: 'cairo', name: 'القاهرة', latitude: 30.0444, longitude: 31.2357, timeZone: 'Africa/Cairo' },
  { id: 'alexandria', name: 'الإسكندرية', latitude: 31.2001, longitude: 29.9187, timeZone: 'Africa/Cairo' },
  { id: 'beheira', name: 'البحيرة (دمنهور)', latitude: 31.0341, longitude: 30.4682, timeZone: 'Africa/Cairo' },
  { id: 'aswan', name: 'أسوان', latitude: 24.0889, longitude: 32.8998, timeZone: 'Africa/Cairo' },
  { id: 'makkah', name: 'مكة المكرمة', latitude: 21.4225, longitude: 39.8262, timeZone: 'Asia/Riyadh' },
  { id: 'madinah', name: 'المدينة المنورة', latitude: 24.4672, longitude: 39.6111, timeZone: 'Asia/Riyadh' },
  { id: 'riyadh', name: 'الرياض', latitude: 24.7136, longitude: 46.6753, timeZone: 'Asia/Riyadh' },
  { id: 'dubai', name: 'دبي', latitude: 25.2048, longitude: 55.2708, timeZone: 'Asia/Dubai' },
  { id: 'jerusalem', name: 'القدس', latitude: 31.7683, longitude: 35.2137, timeZone: 'Asia/Jerusalem' },
];
