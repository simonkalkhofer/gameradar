import { expandOgdName, streetFromOgdAddress, stripDistrictPrefix } from './naming.js';

describe('OGD names and addresses', () => {
  it('expands the abbreviations PA and GA at the start of a name', () => {
    expect(expandOgdName('PA Pilotengasse')).toBe('Parkanlage Pilotengasse');
    expect(expandOgdName('GA Wonkaplatz')).toBe('Grünanlage Wonkaplatz');
    expect(expandOgdName('Ordeltpark')).toBe('Ordeltpark');
    expect(expandOgdName('PAUL-Park')).toBe('PAUL-Park');
  });

  it('removes the district marker and HTML breaks from an address', () => {
    expect(stripDistrictPrefix('21., Pastorstraße 29')).toBe('Pastorstraße 29');
    expect(stripDistrictPrefix('2., Augarten<br />Eingang')).toBe('Augarten Eingang');
    expect(stripDistrictPrefix(null)).toBeNull();
    expect(stripDistrictPrefix('  ')).toBeNull();
  });

  it('takes the street from the first address part', () => {
    expect(streetFromOgdAddress('21., Ruthnergasse, Parkanlage Pfendlergasse 89 ggü')).toBe(
      'Ruthnergasse',
    );
    expect(streetFromOgdAddress(null)).toBeNull();
  });
});
