import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { fetchDashboardOverview } from "@/services/dashboardService";

export function useRealtimeOverview(restaurantId: string | null) {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ["realtimeOverview", restaurantId],
    queryFn: () => fetchDashboardOverview(restaurantId!),
    enabled: !!restaurantId,
    refetchOnWindowFocus: true,
  });

  useEffect(() => {
    if (!restaurantId) return;

    let pusherClient: any = null;
    let channel: any = null;

    import("@/lib/pusher/client").then(({ getPusherClient }) => {
      pusherClient = getPusherClient();
      if (!pusherClient) return;

      channel = pusherClient.subscribe(`restaurant-${restaurantId}`);

      let timeout: NodeJS.Timeout;
      const refetchDebounced = () => {
        clearTimeout(timeout);
        timeout = setTimeout(() => {
          queryClient.invalidateQueries({ queryKey: ["realtimeOverview", restaurantId] });
        }, 1000);
      };

      channel.bind("order_created", refetchDebounced);
      channel.bind("order_updated", refetchDebounced);
      channel.bind("order_status_updated", refetchDebounced);
      channel.bind("bill_generated", refetchDebounced);
      channel.bind("session_closed", refetchDebounced);
      channel.bind("table_status_changed", refetchDebounced);
    });

    return () => {
      if (channel) {
        channel.unbind_all();
        pusherClient?.unsubscribe(`restaurant-${restaurantId}`);
      }
    };
  }, [restaurantId, queryClient]);

  return query;
}
