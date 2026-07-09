

import { useEffect, useCallback, useRef, useState } from 'react';
import { BidUpdateEvent } from '@/types/auction';

// Convert ws/wss URLs to http/https for SockJS compatibility
const getWsUrl = () => {
  const url = process.env.NEXT_PUBLIC_WS_URL || 'http://localhost:8080/ws';
  // SockJS requires http/https, not ws/wss
  return url.replace(/^wss?:\/\//, (match) => {
    return match === 'wss://' ? 'https://' : 'http://';
  });
};

const WS_URL = getWsUrl();

interface UseAuctionSocketOptions {
  auctionId?: string;
  onBidUpdate?: (event: BidUpdateEvent) => void;
  onError?: (error: string) => void;
  onConnect?: () => void;
  onDisconnect?: () => void;
}

export const useAuctionSocket = ({
  auctionId,
  onBidUpdate,
  onError,
  onConnect,
  onDisconnect,
}: UseAuctionSocketOptions) => {
  const [isConnected, setIsConnected] = useState(false);
  const stompClientRef = useRef<any>(null);
  const subscriptionRef = useRef<any>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  /**
   * Connect to WebSocket and establish STOMP connection
   */
  const connect = useCallback(async () => {
    try {
      // Dynamically import SockJS and STOMP client
      const SockJS = (await import('sockjs-client')).default;
      const { Client } = await import('@stomp/stompjs');

      const socket = new SockJS(WS_URL);
      const client = new Client({
        webSocketFactory: () => socket,
        debug: (str: string) => console.log('[STOMP]', str),
      });

      client.onConnect = () => {
        console.log('WebSocket connected');
        setIsConnected(true);
        onConnect?.();

        // Subscribe to auction topic if auctionId provided
        if (auctionId) {
          subscribeToAuction(client, auctionId);
        }
      };

      client.onDisconnect = () => {
        console.log('WebSocket disconnected');
        setIsConnected(false);
        onDisconnect?.();
        scheduleReconnect();
      };

      client.onStompError = (error: any) => {
        console.error('STOMP error:', error);
        onError?.(error.message || 'WebSocket error');
      };

      stompClientRef.current = client;
      client.activate();
    } catch (error) {
      console.error('Failed to connect WebSocket:', error);
      onError?.(error instanceof Error ? error.message : 'Connection failed');
      scheduleReconnect();
    }
  }, [auctionId, onConnect, onDisconnect, onError]);

  /**
   * Subscribe to auction bid updates
   */
  const subscribeToAuction = (client: any, auctionId: string) => {
    if (subscriptionRef.current) {
      subscriptionRef.current.unsubscribe();
    }

    subscriptionRef.current = client.subscribe(
      `/topic/auction/${auctionId}`,
      (message: any) => {
        try {
          const event: BidUpdateEvent = JSON.parse(message.body);
          onBidUpdate?.(event);
        } catch (error) {
          console.error('Failed to parse bid update:', error);
        }
      }
    );

    console.log(`Subscribed to auction: ${auctionId}`);
  };

  /**
   * Place bid via WebSocket
   */
  const placeBid = useCallback(
    (amount: number) => {
      if (!stompClientRef.current?.connected || !auctionId) {
        throw new Error('WebSocket not connected');
      }

      stompClientRef.current.publish({
        destination: `/app/auction/${auctionId}/bid`,
        body: JSON.stringify({ amount }),
      });

      console.log(`Bid placed via WebSocket: ${amount}`);
    },
    [auctionId]
  );

  /**
   * Schedule reconnection attempt
   */
  const scheduleReconnect = () => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
    }

    reconnectTimeoutRef.current = setTimeout(() => {
      console.log('Attempting to reconnect...');
      connect();
    }, 5000);
  };

  /**
   * Disconnect WebSocket
   */
  const disconnect = useCallback(() => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
    }

    if (subscriptionRef.current) {
      subscriptionRef.current.unsubscribe();
    }

    if (stompClientRef.current?.connected) {
      stompClientRef.current.deactivate();
    }
  }, []);

  // Auto-connect on mount
  useEffect(() => {
    connect();

    return () => {
      disconnect();
    };
  }, [connect, disconnect]);

  return {
    isConnected,
    placeBid,
    disconnect,
  };
};
