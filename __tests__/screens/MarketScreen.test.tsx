import React from 'react';
import { render, waitFor } from '@testing-library/react-native';
import MarketScreen from '../../src/screens/MarketScreen';
import { WebSocketMock } from '../../__mocks__/websocket.mock';
import { mockTiingoResponse } from '../../__mocks__/mockData';

// Replace global WebSocket with mock
(global as any).WebSocket = WebSocketMock;

describe('MarketScreen', () => {
  beforeEach(() => {
    WebSocketMock.clearInstances();
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.runOnlyPendingTimers();
    jest.useRealTimers();
  });

  it('should render title', () => {
    const { getByText } = render(<MarketScreen />);
    expect(getByText('EUR/USD Market (live)')).toBeTruthy();
  });

  it('should render description', () => {
    const { getByText } = render(<MarketScreen />);
    expect(getByText('Live forex quotes streamed from Tiingo FX API.')).toBeTruthy();
  });

  it('should connect to WebSocket', async () => {
    render(<MarketScreen />);

    await waitFor(() => {
      const ws = WebSocketMock.getLastInstance();
      expect(ws?.url).toBe('wss://api.tiingo.com/fx');
    });
  });

  it('should display quotes when received', async () => {
    const { getByText } = render(<MarketScreen />);

    await waitFor(() => {
      const ws = WebSocketMock.getLastInstance();
      if (ws) {
        ws.simulateMessage(mockTiingoResponse);
      }
    });

    jest.runAllTimers();

    await waitFor(() => {
      expect(getByText('EUR/USD')).toBeTruthy();
    });
  });
});
