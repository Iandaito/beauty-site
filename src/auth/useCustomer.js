import { useCallback, useEffect, useState } from "react";
import { apiGet } from "../api/client";

// ログイン中の会員を取る。未ログイン・通信失敗は customer = null。
export function useCustomer() {
  const [customer, setCustomer] = useState(null);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    try {
      const response = await apiGet("/api/account/me");
      setCustomer(response.status === 200 ? await response.json() : null);
    } catch {
      setCustomer(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    reload();
  }, [reload]);

  return { customer, loading, reload };
}
