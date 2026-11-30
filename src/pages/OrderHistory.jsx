import { useEffect, useState } from "react";
import { Link,useNavigate } from "react-router-dom";
import "./OrderHistory.css";

function OrderHistory() {

  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  useEffect(() => {

    fetch("http://localhost:8080/api/admin/orders", {
      credentials: "include"
    })

      .then((response) => {

        if (response.status === 401 || response.status === 403) {
          navigate("/admin/login", {
            replace: true,
            state:{from:"/orders"}
          });
          
          return null;
        }

        if (!response.ok) {
          throw new Error("注文履歴を取得できませんでした");
        }

        return response.json();
      })

      .then((data) => {
        if (data) setOrders(data);
      })

      .catch((error) => {
        console.error(error);
        setError("注文履歴の取得に失敗しました");
      })

      .finally(() => {
        setIsLoading(false);
      });

  }, [navigate]);


  const formatStatus = (status) => {

    if (status === "PAID") {
      return "支払い済み";
    }

    if (status === "PENDING") {
      return "支払い待ち";
    }

    if (status === "FAILED") {
      return "決済失敗";
    }

    return status;
  };


  const formatDate = (date) => {

    if (!date) {
      return "－";
    }

    return new Date(date).toLocaleString(
      "ja-JP"
    );
  };


  if (isLoading) {
    return <p>注文履歴を読み込んでいます...</p>;
  }


  if (error) {
    return <p>{error}</p>;
  }


  return (
    <div className="order-history">

      <Link
        to="/"
        className="home-link"
      >
        ホームへ戻る
      </Link>

      <h1>注文履歴</h1>


      {orders.length === 0 ? (

        <p>注文履歴はありません</p>

      ) : (

        orders.map((order,index) => (

          <div
            key={order.id}
            className="order-card"
            style={{
              animationDelay:`${index * 0.15}s`
            }}
          >

            <div className="order-header">

              <h2>
                注文番号 #{order.id}
              </h2>

              <span
                className={`order-status ${order.status.toLowerCase()}`}
              >
                {formatStatus(order.status)}
              </span>

            </div>


            <div className="order-info">

              <p>
                注文日時：
                {formatDate(order.createdAt)}
              </p>

              <p>
                支払い日時：
                {formatDate(order.paidAt)}
              </p>

            </div>


            <div className="order-items">

              {order.items.map((item) => (

                <div
                  key={item.productId}
                  className="order-item"
                >

                  <div>
                    <strong>
                      {item.productName}
                    </strong>

                    <p>
                      {item.unitPrice.toLocaleString()}円
                      ×
                      {item.quantity}個
                    </p>
                  </div>


                  <p className="subtotal">
                    {item.subtotal.toLocaleString()}円
                  </p>

                </div>

              ))}

            </div>


            <div className="order-total">

              合計：
              <strong>
                {order.totalAmount.toLocaleString()}円
              </strong>

            </div>

          </div>

        ))

      )}

    </div>
  );
}

export default OrderHistory;