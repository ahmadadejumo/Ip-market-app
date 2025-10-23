// src/components/MarketTrendChartLive.tsx
import React, { useEffect, useRef, useState } from 'react';
import { View, Text, ActivityIndicator, Dimensions } from 'react-native';
import tw from 'twrnc';
import { LineChart } from 'react-native-chart-kit';

type Point = { t: string; v: number };

/**
 * Live Tiingo FX chart component.
 * - token: Tiingo API token (use env / secure storage in production)
 * - tickers: array of tickers like ['eurusd']
 * - maxPoints: number of points to keep (default 60)
 * - maxLabels: maximum number of X-axis labels to render (optional).
 */
export default function MarketTrendChartLive({
  token,
  tickers = ['eurusd'],
  maxPoints = 60,
  maxLabels,
}: {
  token: string;
  tickers?: string[];
  maxPoints?: number;
  maxLabels?: number;
}) {
  const [points, setPoints] = useState<Point[]>([]); // oldest -> newest
  const [connected, setConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectRef = useRef(0);
  const screenWidth = Dimensions.get('window').width - 32;

  useEffect(() => {
    if (!token) {
      setError('Tiingo token required');
      return;
    }

    // Use token in URL (Tiingo expects token as URL param)
    const url = `wss://api.tiingo.com/fx?token=${token}`;
    const ws = new WebSocket(url);
    wsRef.current = ws;

    ws.onopen = () => {
      setConnected(true);
      reconnectRef.current = 0;
      setError(null);

      // subscribe (do NOT include token here)
      const msg = {
        eventName: 'subscribe',
        authorization: token,
        eventData: { tickers },
      };

      try {
        ws.send(JSON.stringify(msg));
      } catch (e) {
        console.warn('subscribe send failed', e);
      }
    };

    ws.onmessage = (ev) => {
      try {
        const payload = JSON.parse(ev.data as string);

        if (payload?.messageType === 'A' && payload.data) {
          const rows = payload.data;

          // Normalize rows to an array of row-items
          const safeRows: any[] = (() => {
            // Cases:
            // - payload.data is a single object -> wrap
            // - payload.data is a nested array of arrays or objects -> use as-is
            // - payload.data is a single array row -> wrap
            if (!Array.isArray(rows)) return [rows];
            if (Array.isArray(rows) && rows.length === 0) return [];
            // If rows[0] is primitive (string/number) treat rows as a single row
            if (typeof rows[0] === 'string' || typeof rows[0] === 'number') return [rows];
            // else rows is already an array of rows (objects or arrays)
            return rows;
          })();

          safeRows.forEach((row: any) => {
            // object-shaped row { baseCurrency, quoteCurrency, midPrice, timestamp }
            if (row && typeof row === 'object' && !Array.isArray(row)) {
              if (row.midPrice != null) {
                const time = new Date(row.timestamp ?? Date.now()).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                  second: '2-digit',
                });
                const pt: Point = { t: time, v: Number(row.midPrice) };
                setPoints((prev) => {
                  const next = [...prev, pt];
                  return next.length > maxPoints ? next.slice(next.length - maxPoints) : next;
                });
              }
              return;
            }

            // array-shaped row (example): [ "Q", "eurusd", "timestamp", bidSize, bidPrice, midPrice, askSize, askPrice ]
            if (Array.isArray(row)) {
              const timestamp = String(row[2] ?? new Date().toISOString());
              const midIdx = 5;
              const mid = row.length > midIdx ? Number(row[midIdx]) : NaN;
              if (!Number.isNaN(mid)) {
                const time = new Date(timestamp).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                  second: '2-digit',
                });
                const pt: Point = { t: time, v: mid };
                setPoints((prev) => {
                  const next = [...prev, pt];
                  return next.length > maxPoints ? next.slice(next.length - maxPoints) : next;
                });
              }
              return;
            }
          });
        }
      } catch (err) {
        // ignore parse errors but capture for debugging if necessary
        // console.warn('parse error chart', err);
      }
    };

    ws.onerror = (e) => {
      console.warn('Tiingo WS error', e);
      setError('WebSocket error');
    };

    ws.onclose = (ev) => {
      setConnected(false);
      console.log('Tiingo WS closed', ev.code, ev.reason);
      // lightweight reconnect with backoff
      reconnectRef.current += 1;
      const backoff = Math.min(30_000, 2 ** reconnectRef.current * 1000 + Math.random() * 1000);
      setTimeout(() => {
        try {
          const newWs = new WebSocket(url);
          wsRef.current = newWs;
        } catch (e) {
          console.warn('reconnect failed', e);
        }
      }, backoff);
    };

    return () => {
      try {
        ws.close();
      } catch (e) {}
      wsRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, JSON.stringify(tickers), maxPoints]);

  // Chart-ready arrays (labels left->right oldest->newest)
  const labels = points.map((p) => p.t);
  const values = points.map((p) => p.v);

  // compute maximum labels to display:
  // If caller supplied maxLabels use it; otherwise compute a reasonable default based on screen width
  const computedMaxLabels =
    typeof maxLabels === 'number' && maxLabels > 0
      ? Math.max(1, Math.floor(maxLabels))
      : Math.max(3, Math.floor(screenWidth / 60)); // around 60px per label by default

  // create displayedLabels by downsampling full labels so we show at most `computedMaxLabels`
  let displayedLabels: string[] = [];
  if (labels.length === 0) displayedLabels = [];
  else {
    const step = Math.max(1, Math.ceil(labels.length / computedMaxLabels));
    displayedLabels = labels.map((lab, i) => (i % step === 0 ? lab : ''));
  }

  if (error) {
    return (
      <View style={tw`bg-red-50 border border-red-200 p-3 rounded my-2`}>
        <Text style={tw`text-red-700`}>Chart error: {error}</Text>
      </View>
    );
  }

  if (!connected && points.length === 0) {
    return (
      <View style={tw`items-center justify-center py-4`}>
        <ActivityIndicator />
        <Text style={tw`text-sm text-gray-600 mt-2`}>Connecting to Tiingo...</Text>
      </View>
    );
  }

  if (values.length === 0) {
    return (
      <View style={tw`p-3`}>
        <Text style={tw`text-gray-600`}>Waiting for live data...</Text>
      </View>
    );
  }

  return (
    <View style={tw`bg-white mb-4`}>
      <Text style={tw`font-semibold mb-2`}>Live FX Trend ({tickers.join(', ').toUpperCase()})</Text>

      <LineChart
        data={{ labels: displayedLabels, datasets: [{ data: values }] }}
        width={screenWidth}
        height={220}
        withDots={false}
        withInnerLines={false}
        fromZero={false}
        chartConfig={{
          backgroundGradientFrom: '#ffffff',
          backgroundGradientTo: '#ffffff',
          decimalPlaces: 5,
          propsForBackgroundLines: { strokeWidth: 0.5, stroke: '#e6e6e6' },
          color: (opacity = 1) => `rgba(34,139,230, ${opacity})`,
          labelColor: (opacity = 1) => `rgba(100,100,100, ${opacity})`,
          style: { borderRadius: 12 },
          strokeWidth: 2,
        }}
        bezier
        style={{ borderRadius: 12 }}
        verticalLabelRotation={-45}
        segments={4}
      />
    </View>
  );
}
