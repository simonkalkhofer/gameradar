/** @type {import('jest').Config} */
module.exports = {
  rootDir: 'src',
  moduleFileExtensions: ['js', 'json', 'ts'],
  testRegex: '.*[.]spec[.]ts$',
  extensionsToTreatAsEsm: ['.ts'],
  moduleNameMapper: { '^([.]{1,2}/.*)[.]js$': '$1' },
  transform: {
    '^.+[.]ts$': ['ts-jest', { useESM: true, tsconfig: '<rootDir>/../tsconfig.json' }],
  },
  testEnvironment: 'node',
  collectCoverageFrom: ['**/*.ts', '!main.ts'],
  coverageDirectory: '../coverage',
};
