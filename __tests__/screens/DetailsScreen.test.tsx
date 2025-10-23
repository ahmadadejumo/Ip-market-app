import React from 'react';
import { render } from '@testing-library/react-native';
import DetailsScreen from '../../src/screens/DetailsScreen';
import { mockIPData } from '../../__mocks__/mockData';

// Mock navigation
jest.mock('@react-navigation/native', () => ({
  ...jest.requireActual('@react-navigation/native'),
  useRoute: () => ({
    params: {
      ipData: mockIPData,
      imageUri: 'https://example.com/image.jpg',
    },
  }),
}));

describe('DetailsScreen', () => {
  it('should render title', () => {
    const { getByText } = render(<DetailsScreen />);
    expect(getByText('Details')).toBeTruthy();
  });

  it('should display IP address', () => {
    const { getByText } = render(<DetailsScreen />);
    expect(getByText('8.8.8.8')).toBeTruthy();
  });

  it('should display location', () => {
    const { getByText } = render(<DetailsScreen />);
    expect(getByText(/Mountain View/)).toBeTruthy();
  });

  it('should display ISP', () => {
    const { getByText } = render(<DetailsScreen />);
    expect(getByText(/Google LLC/)).toBeTruthy();
  });

  it('should show image message when image provided', () => {
    const { getByText } = render(<DetailsScreen />);
    expect(getByText('Selected image from the Home slider')).toBeTruthy();
  });
});
