import { useEffect, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { apiGet, apiPost } from "../../api/client";
import { NETWORK_ERROR } from "../../account/messages";
import { useCustomer } from "../../auth/useCustomer";
import PasskeyButton from "../../components/PasskeyButton";
import "./Account.css";

const STATUS = { PAID: "支払い済み", PENDING: "支払い待ち", FAILED: "決済失敗" };

function MyPage() {
  const { customer, loading } = useCustomer();
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    if (!customer) return;
    apiGet("/api/account/orders")
      .then(async (response) => {
        if (response.status === 200) {
          setOrders(await response.json());
        } else if (response.status === 401 || response.status === 403) {
          navigate("/login", { replace: true, state: { from: "/mypage" } });
        } else {
          setError(NETWORK_ERROR);
        }
      })
      .catch(() => setError(NETWORK_ERROR));
  }, [customer, navigate]);

  const logout = async () => {
    setError("");
    try {
      const response = await apiPost("/api/account/logout");
      if (response.ok) {
        navigate("/");
      } else {
        setError(NETWORK_ERROR);
      }
    } catch {
      setError(NETWORK_ERROR);
    }
  };

  if (loading) return <p>読み込んでいます...</p>;
  if (!customer) return <Navigate to="/login" replace state={{ from: "/mypage" }} />;

  return (
    <div className="account-page">
      <Link to="/" className="account-home-link">ホームへ戻る</Link>
      <h1>マイページ</h1>
      <dl className="account-info">
        <dt>メールアドレス</dt><dd>{customer.email}</dd>
        <dt>お名前</dt><dd>{customer.name}</dd>
        <dt>住所</dt><dd>{customer.address}</dd>
        <dt>電話番号</dt><dd>{customer.phoneNumber}</dd>
      </dl>

      <h2>注文履歴</h2>
      {orders === null ? null : orders.length === 0 ? (
        <p>注文履歴はありません</p>
      ) : (
        <ul className="account-orders">
          {orders.map((order) => (
            <li key={order.id}>
              <Link to={`/orders/${order.orderToken}`}>
                {new Date(order.createdAt).toLocaleString("ja-JP")}
                {" "}{STATUS[order.status] ?? order.status}
                {" "}{order.totalAmount.toLocaleString()}円
              </Link>
            </li>
          ))}
        </ul>
      )}

      <h2>パスキー</h2>
      <PasskeyButton mode="register" basePath="/api/account" />

      <button type="button" className="account-sub-button" onClick={logout}>
        ログアウト
      </button>
      {error && <p className="account-error">{error}</p>}
    </div>
  );
}

export default MyPage;
