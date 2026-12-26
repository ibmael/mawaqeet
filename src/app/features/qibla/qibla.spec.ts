import { directionName, kaabaDistanceKm, qiblaBearing, turnBetween } from './qibla';

describe('qibla', () => {
  it('matches known bearings', () => {
    expect(qiblaBearing({ latitude: 30.0444, longitude: 31.2357 })).toBeCloseTo(136.1, 0);
    expect(qiblaBearing({ latitude: 51.5074, longitude: -0.1278 })).toBeCloseTo(119, 0);
    expect(directionName(136)).toBe('الجنوب الشرقي');
    expect(directionName(350)).toBe('الشمال');
  });

  it('measures the distance to the Kaaba', () => {
    const cairo = kaabaDistanceKm({ latitude: 30.0444, longitude: 31.2357 });
    expect(cairo).toBeGreaterThan(1270);
    expect(cairo).toBeLessThan(1300);
  });

  it('turns the short way past north', () => {
    expect(turnBetween(350, 10)).toBe(20);
    expect(turnBetween(10, 350)).toBe(-20);
  });
});
