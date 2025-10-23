import React, { useCallback, useEffect, useRef, useState } from 'react';
import { SafeAreaView, Text, View, FlatList } from 'react-native';
import tw from 'twrnc';
import MarketTrendChartLive from '../components/MarketTrendChart';

type FXQuote = {
  baseCurrency: string;
  quoteCurrency: string;
  midPrice: number;
  timestamp: string;
  rawTicker?: string;
};

const TIINGO_API_TOKEN = '577acdba7c4df3289b28f8dff84361e30097af5c';

export default function MarketScreen() {
  const [quotes, setQuotes] = useState<FXQuote[]>([]);
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectRef = useRef(0);
  const desiredTickers = ['eurusd'];

  const pushQuote = useCallback((q: FXQuote) => {
    setQuotes((prev) => [q, ...prev].slice(0, 200));
  }, []);

  const parseAndPush = useCallback(
    (payload: any) => {
      if (!payload) return;

      // payload.data may be an array of rows; each row can be an object or an array
      const rows = payload.data;

      if (!rows) return;

      // If payload.data is an array of arrays/objects
      if (Array.isArray(rows)) {
        // If it's a single row encoded as an array (like your example),
        // Tiingo sometimes returns payload.data as a single array row (not nested).
        // So normalize to array of rows:
        const normalizedRows =
          Array.isArray(rows[0]) || typeof rows[0] === 'object' ? rows : [rows];

        normalizedRows.forEach((row: any) => {
          // case A: row is an object { baseCurrency, quoteCurrency, midPrice, timestamp, ... }
          if (row && typeof row === 'object' && !Array.isArray(row)) {
            if (row.midPrice != null) {
              const base =
                (row.baseCurrency ?? '').toUpperCase() ||
                (row.pair ? row.pair.slice(0, 3).toUpperCase() : 'EUR');
              const quote =
                (row.quoteCurrency ?? '').toUpperCase() ||
                (row.pair ? row.pair.slice(3).toUpperCase() : 'USD');
              pushQuote({
                baseCurrency: base,
                quoteCurrency: quote,
                midPrice: Number(row.midPrice),
                timestamp: row.timestamp ?? new Date().toISOString(),
                rawTicker: row.pair ?? undefined,
              });
            }
            return;
          }

          // case B: row is an array (your example)
          if (Array.isArray(row)) {
            // defensive: ensure length >= 6 for midPrice at index 5
            // example indices: [0:type,1:ticker,2:timestamp,3:bidSize,4:bidPrice,5:midPrice,6:askSize,7:askPrice]
            const tickerRaw = String(row[1] ?? '').toLowerCase();
            const timestamp = String(row[2] ?? new Date().toISOString());
            const midIdx = 5;
            const mid = row.length > midIdx ? Number(row[midIdx]) : null;

            if (!Number.isNaN(mid) && mid != null) {
              const base = tickerRaw.slice(0, 3).toUpperCase() || 'EUR';
              const quote = tickerRaw.slice(3).toUpperCase() || 'USD';
              pushQuote({
                baseCurrency: base,
                quoteCurrency: quote,
                midPrice: mid,
                timestamp,
                rawTicker: tickerRaw,
              });
            }
            return;
          }
        });
      }
    },
    [pushQuote],
  );

  const connect = useCallback(() => {
    if (!TIINGO_API_TOKEN) {
      console.warn('Tiingo token missing — set TIINGO_API_TOKEN from secure storage or env var.');
      return;
    }

    // close existing socket if any
    try {
      wsRef.current?.close();
    } catch (e) {}

    const url = `wss://api.tiingo.com/fx`;
    const ws = new WebSocket(url);
    wsRef.current = ws;

    ws.onopen = () => {
      console.log('✅ Connected to Tiingo FX WebSocket');
      reconnectRef.current = 0;

      const subscribeMsg = {
        eventName: 'subscribe',
        authorization: TIINGO_API_TOKEN,
        eventData: {
          tickers: desiredTickers,
        },
      };

      try {
        ws.send(JSON.stringify(subscribeMsg));
        console.log('Sent subscribe:', subscribeMsg);
      } catch (e) {
        console.warn('subscribe send failed', e);
      }
    };

    ws.onmessage = (ev) => {
      try {
        const payload = JSON.parse(ev.data as string);
        // Helpful debug: console.log('tiingo payload', payload);
        if (payload?.messageType) {
          // We only process messageType 'A' (aggregate / quote updates)
          if (payload.messageType === 'A') {
            parseAndPush(payload);
          } else {
            // other message types can be logged if needed
            // console.log('Tiingo MSG type', payload.messageType);
          }
        } else {
          // fallback in case the server uses another envelope
          parseAndPush(payload);
        }
      } catch (err) {
        console.warn('WS parse error', err);
      }
    };

    ws.onerror = (err) => {
      console.warn('❌ Tiingo WS error', err);
    };

    ws.onclose = (ev) => {
      console.log('🔌 Tiingo FX WebSocket closed', ev.code, ev.reason);
      // reconnect with backoff
      reconnectRef.current += 1;
      const backoff = Math.min(30_000, 2 ** reconnectRef.current * 1000 + Math.random() * 1000);
      setTimeout(() => connect(), backoff);
    };
  }, [desiredTickers, parseAndPush]);

  useEffect(() => {
    connect();
    return () => {
      try {
        wsRef.current?.close();
        wsRef.current = null;
      } catch (e) {}
    };
  }, [connect]);

  return (
    <View style={tw`flex-1 bg-white px-4 pb-4 pt-[60px] android:pt-[80px]`}>
      <Text style={tw`text-2xl font-bold mb-4`}>EUR/USD Market (live)</Text>

      {/* live chart component that accepts token + tickers */}
      <MarketTrendChartLive token={TIINGO_API_TOKEN} tickers={desiredTickers} maxPoints={60} />

      <View style={tw`bg-gray-100 rounded p-3 mb-4`}>
        <Text style={tw`text-sm text-gray-600`}>
          Live forex quotes streamed from Tiingo FX API.
        </Text>
      </View>

      <FlatList
        data={quotes}
        keyExtractor={(item, idx) => `${item.timestamp}-${idx}`}
        renderItem={({ item }) => (
          <View style={tw`py-2 border-b border-gray-200`}>
            <Text style={tw`font-semibold`}>
              {item.baseCurrency}/{item.quoteCurrency}
            </Text>
            <Text style={tw`text-sm text-gray-600`}>Mid Price: {item.midPrice.toFixed(5)}</Text>
            <Text style={tw`text-xs text-gray-400`}>
              {new Date(item.timestamp).toLocaleTimeString()}
            </Text>
          </View>
        )}
      />
    </View>
  );
}
