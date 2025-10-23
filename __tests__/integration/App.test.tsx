import React from 'react';
import { render } from '@testing-library/react-native';
import App from '../../App';

jest.mock('../../src/navigation/TabNavigator', () => {
  return function MockTabNavigator() {
    return null;
  };
});

describe('App', () => {
  it('should render without crashing', () => {
    const { root } = render(<App />);
    expect(root).toBeTruthy();
  });
});
