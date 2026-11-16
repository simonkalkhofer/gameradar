import { DEFAULT_SPORTS } from '@gameradar/shared';
import { generateVenueName } from './naming.js';
import {
  normalizeSportKeys,
  ogdTokenToSportKey,
  osmSportToKeys,
  placeLabel,
  splitOgdList,
} from './sports.js';

describe('OSM sport mapping', () => {
  it('maps soccer to football and beachvolleyball to volleyball', () => {
    expect(osmSportToKeys('soccer')).toEqual(['football']);
    expect(osmSportToKeys('beachvolleyball')).toEqual(['volleyball']);
    expect(osmSportToKeys('table_tennis')).toEqual(['table_tennis']);
    expect(osmSportToKeys('chess')).toEqual(['chess']);
    expect(osmSportToKeys('basketball')).toEqual(['basketball']);
  });

  it('maps several values separated by semicolons to several sports', () => {
    expect(osmSportToKeys('soccer;basketball')).toEqual(['basketball', 'football']);
    expect(osmSportToKeys('basketball;handball;volleyball;running;soccer')).toEqual([
      'basketball',
      'football',
      'volleyball',
    ]);
  });

  it('merges volleyball and beachvolleyball into one sport', () => {
    expect(osmSportToKeys('volleyball;beachvolleyball')).toEqual(['volleyball']);
  });

  it('ignores values that are not imported, such as table_soccer', () => {
    expect(osmSportToKeys('table_soccer')).toEqual([]);
    expect(osmSportToKeys('soccer;handball')).toEqual(['football']);
    expect(osmSportToKeys(undefined)).toEqual([]);
  });

  it('only produces keys of the sport catalog', () => {
    const keys = DEFAULT_SPORTS.map((sport) => sport.key);
    for (const key of osmSportToKeys('soccer;basketball;volleyball;table_tennis;chess')) {
      expect(keys).toContain(key);
    }
    expect(normalizeSportKeys(['unknown', 'chess', 'chess'])).toEqual(['chess']);
  });
});

describe('OGD token mapping', () => {
  it('recognizes sports and common typos', () => {
    expect(ogdTokenToSportKey('Fußball')).toBe('football');
    expect(ogdTokenToSportKey('Fussball')).toBe('football');
    expect(ogdTokenToSportKey('Basketball')).toBe('basketball');
    expect(ogdTokenToSportKey('Basektball')).toBe('basketball');
    expect(ogdTokenToSportKey('Streetball')).toBe('basketball');
    expect(ogdTokenToSportKey('Vollyball')).toBe('volleyball');
    expect(ogdTokenToSportKey('Beachvolleyball')).toBe('volleyball');
    expect(ogdTokenToSportKey('Tischtennis')).toBe('table_tennis');
    expect(ogdTokenToSportKey('Bodenschach')).toBe('chess');
  });

  it('does not treat table football or playground equipment as a sport', () => {
    expect(ogdTokenToSportKey('Tischfußball')).toBeNull();
    expect(ogdTokenToSportKey('Klettern')).toBeNull();
    expect(ogdTokenToSportKey('Boccia')).toBeNull();
    expect(ogdTokenToSportKey('')).toBeNull();
  });

  it('splits lists with commas and HTML line breaks', () => {
    expect(splitOgdList('a, b<br />c,<br />d')).toEqual(['a', 'b', 'c', 'd']);
    expect(splitOgdList(null)).toEqual([]);
  });
});

describe('name generation', () => {
  it('uses the generic noun of the sports', () => {
    expect(placeLabel(['basketball'])).toBe('Basketballplatz');
    expect(placeLabel(['football'])).toBe('Fußballplatz');
    expect(placeLabel(['basketball', 'football'])).toBe('Ballspielplatz');
    expect(placeLabel(['football', 'table_tennis'])).toBe('Sportplatz');
  });

  it('builds "<noun> <street>" when a street is known', () => {
    expect(generateVenueName(['basketball'], 'Kuenburggasse 6', 21)).toBe(
      'Basketballplatz Kuenburggasse 6',
    );
  });

  it('falls back to "<noun>, <n>. Bezirk" and never invents a proper name', () => {
    expect(generateVenueName(['basketball', 'football'], null, 10)).toBe(
      'Ballspielplatz, 10. Bezirk',
    );
    expect(generateVenueName(['table_tennis'], '  ', null)).toBe('Tischtennisplatz, Wien');
  });
});
