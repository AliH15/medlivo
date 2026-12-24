import { useEffect, useRef } from 'react';
import { supabase } from '../lib/supabase';

interface UseRealtimeOptions {
  channelName: string;
  table: 'appointments' | 'doctors' | 'availability' | 'reviews';
  filter?: string;
  enabled?: boolean;
  onEvent: () => void;
}

export function useRealtimeSubscription({
  channelName,
  table,
  filter,
  enabled = true,
  onEvent,
}: UseRealtimeOptions) {
  const onEventRef = useRef(onEvent);
  onEventRef.current = onEvent;

  useEffect(() => {
    if (!enabled) return;

    const channel = supabase
      .channel(channelName)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table,
          ...(filter ? { filter } : {}),
        },
        () => {
          onEventRef.current();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [channelName, table, filter, enabled]);
}
