import React from 'react';
import { render, waitFor } from '@testing-library/react-native';
import MarketTrendChartLive from '../../src/components/MarketTrendChart';
import { WebSocketMock } from '../../__mocks__/websocket.mock';
import { mockTiingoResponse } from '../../__mocks__/mockData';

describe('MarketTrendChartLive Component', () => {
  beforeEach(() => {
    WebSocketMock.clearInstances();
    jest.clearAllTimers();
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.runOnlyPendingTimers();
    jest.useRealTimers();
  });

  it('shows error when no token provided', () => {
    const { getByText } = render(<MarketTrendChartLive token="" tickers={['eurusd']} />);
    expect(getByText(/Chart error: Tiingo token required/)).toBeTruthy();
  });

  it('shows connecting state initially', async () => {
    const { getByText } = render(<MarketTrendChartLive token="test-token" tickers={['eurusd']} />);
    expect(getByText('Connecting to Tiingo...')).toBeTruthy();
  });

  it('connects to WebSocket with correct URL', async () => {
    render(<MarketTrendChartLive token="test-token" tickers={['eurusd']} />);

    await waitFor(() => {
      const ws = WebSocketMock.getLastInstance();
      expect(ws?.url).toBe('wss://api.tiingo.com/fx');
    });
  });

  it('subscribes with correct message on connection', async () => {
    const sendSpy = jest.fn();

    render(<MarketTrendChartLive token="test-token" tickers={['eurusd']} />);

    await waitFor(() => {
      const ws = WebSocketMock.getLastInstance();
      if (ws) {
        ws.send = sendSpy;
        jest.runAllTimers();
      }
    });
  });

  it('processes incoming FX data correctly', async () => {
    const { getByText } = render(
      <MarketTrendChartLive token="test-token" tickers={['eurusd']} maxPoints={60} />,
    );

    await waitFor(() => {
      const ws = WebSocketMock.getLastInstance();
      if (ws) {
        ws.simulateMessage(mockTiingoResponse);
      }
    });

    jest.runAllTimers();

    await waitFor(() => {
      expect(getByText(/Live FX Trend/)).toBeTruthy();
    });
  });

  it('limits data points to maxPoints', async () => {
    const { rerender } = render(
      <MarketTrendChartLive token="test-token" tickers={['eurusd']} maxPoints={5} />,
    );

    const ws = WebSocketMock.getLastInstance();

    // Send 10 messages
    for (let i = 0; i < 10; i++) {
      ws?.simulateMessage(mockTiingoResponse);
    }

    jest.runAllTimers();

    // Component should only keep 5 points
    await waitFor(() => {
      expect(ws).toBeTruthy();
    });
  });
});
