export const mockIPData = {
  ip: '8.8.8.8',
  city: 'Mountain View',
  region: 'California',
  country: 'United States',
  flag: { emoji: '🇺🇸' },
  connection: {
    isp: 'Google LLC',
    org: 'Google Public DNS',
  },
  timezone: {
    id: 'America/Los_Angeles',
    utc: '-08:00',
    current_time: '2025-10-23T10:30:00-08:00',
  },
};

export const mockFXQuoteObject = {
  baseCurrency: 'EUR',
  quoteCurrency: 'USD',
  midPrice: 1.08234,
  timestamp: '2025-10-23T18:30:00Z',
  pair: 'eurusd',
};

export const mockFXQuoteArray = [
  'Q',
  'eurusd',
  '2025-10-23T18:30:00Z',
  1000,
  1.0823,
  1.08234,
  1000,
  1.08238,
];

export const mockTiingoResponse = {
  messageType: 'A',
  data: [mockFXQuoteArray],
};

export const mockImages = [
  'https://picsum.photos/600/400?image=80',
  'https://picsum.photos/600/400?image=20',
  'https://picsum.photos/600/400?image=60',
];
