import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import HomeScreen from '../../src/screens/HomeScreen';
import { mockIPData } from '../../__mocks__/mockData';

// Mock navigation
const mockNavigate = jest.fn();
jest.mock('@react-navigation/native', () => ({
  ...jest.requireActual('@react-navigation/native'),
  useNavigation: () => ({
    navigate: mockNavigate,
  }),
}));

describe('HomeScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn(() =>
      Promise.resolve({
        json: () => Promise.resolve(mockIPData),
      }),
    ) as jest.Mock;
  });

  it('renders the title', async () => {
    const { findByText } = render(<HomeScreen />);
    expect(await findByText('IP & ISP Finder')).toBeTruthy();
  });

  it('renders the input field', async () => {
    const { findByPlaceholderText } = render(<HomeScreen />);
    expect(await findByPlaceholderText('Enter IP (or leave empty to detect)')).toBeTruthy();
  });

  it('fetches IP automatically on mount', async () => {
    render(<HomeScreen />);
    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith('https://ipwho.is/');
    });
  });

  it('fetches specific IP when entered', async () => {
    const { findByPlaceholderText, findByText } = render(<HomeScreen />);

    const input = await findByPlaceholderText('Enter IP (or leave empty to detect)');
    fireEvent.changeText(input, '1.1.1.1');

    const button = await findByText('Lookup IP');
    fireEvent.press(button);

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith('https://ipwho.is/1.1.1.1');
    });
  });

  it('navigates to Details screen with current data', async () => {
    const { findByText } = render(<HomeScreen />);

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalled();
    });

    const button = await findByText('Go to Details (view current data)');
    fireEvent.press(button);

    expect(mockNavigate).toHaveBeenCalledWith('Details', expect.any(Object));
  });
});
