import { CategoryLabelPipe } from './category-label.pipe';
import { ProcessingTimePipe } from './processing-time.pipe';

describe('ProcessingTimePipe', () => {
  const pipe = new ProcessingTimePipe();

  it.each([
    [1, '1 day'],
    [5, '5 days'],
    [13, '13 days'],
    [15, 'about 2 weeks'],
    [45, 'about 6 weeks'],
    [60, 'about 2 months'],
    [90, 'about 3 months'],
  ])('%s days -> "%s"', (days, expected) => {
    expect(pipe.transform(days)).toBe(expected);
  });

  it('handles missing or invalid values', () => {
    expect(pipe.transform(null)).toBe('Not specified');
    expect(pipe.transform(undefined)).toBe('Not specified');
    expect(pipe.transform(0)).toBe('Not specified');
    expect(pipe.transform(Number.NaN)).toBe('Not specified');
  });
});

describe('CategoryLabelPipe', () => {
  const pipe = new CategoryLabelPipe();

  it('turns API codes into labels', () => {
    expect(pipe.transform('TOURISM')).toBe('Tourism');
    expect(pipe.transform('BUSINESS')).toBe('Business');
  });

  it('returns unknown values unchanged and empty for no value', () => {
    expect(pipe.transform('SOMETHING')).toBe('SOMETHING');
    expect(pipe.transform(null)).toBe('');
  });
});
