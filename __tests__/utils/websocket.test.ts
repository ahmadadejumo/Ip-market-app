import { WebSocketMock } from '../../__mocks__/websocket.mock';

describe('WebSocketMock', () => {
  beforeEach(() => {
    WebSocketMock.clearInstances();
  });

  it('should create instance with URL', () => {
    const ws = new WebSocketMock('wss://test.com');
    expect(ws.url).toBe('wss://test.com');
  });

  it('should open connection', (done) => {
    const ws = new WebSocketMock('wss://test.com');
    ws.onopen = () => {
      expect(ws.readyState).toBe(WebSocketMock.OPEN);
      done();
    };
  });

  it('should send messages', () => {
    const ws = new WebSocketMock('wss://test.com');
    ws.readyState = WebSocketMock.OPEN;
    expect(() => ws.send('test')).not.toThrow();
  });

  it('should throw when sending while closed', () => {
    const ws = new WebSocketMock('wss://test.com');
    expect(() => ws.send('test')).toThrow();
  });

  it('should simulate message', (done) => {
    const ws = new WebSocketMock('wss://test.com');
    const testData = { test: 'data' };

    ws.onmessage = (event) => {
      expect(JSON.parse(event.data)).toEqual(testData);
      done();
    };

    ws.simulateMessage(testData);
  });

  it('should close connection', (done) => {
    const ws = new WebSocketMock('wss://test.com');

    ws.onclose = (event) => {
      expect(event.code).toBe(1000);
      expect(ws.readyState).toBe(WebSocketMock.CLOSED);
      done();
    };

    ws.close();
  });
});
