import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";

function OrderDetail() {

  const { token } = useParams();

  const [order, setOrder] =
    useState(null);

  const [error, setError] =
    useState("");


  useEffect(() => {

    fetch(
      `http://localhost:8080/api/orders/token/${token}`
    )

      .then((response) => {

        if (!response.ok) {
          throw new Error(
            "注文情報を取得できませんでした"
          );
        }

        return response.json();
      })

      .then((data) => {
        setOrder(data);
      })

      .catch(() => {
        setError(
          "注文情報が見つかりません"
        );
      });

  }, [token]);


  if (error) {
    return <p>{error}</p>;
  }


  if (!order) {
    return <p>読み込み中...</p>;
  }


  return (
    <div>

      <Link to="/">
        ホームへ戻る
      </Link>

      <h1>
        注文 #{order.id}
      </h1>

      <p>
        状態：
        {order.status === "PAID"
          ? "支払い済み"
          : order.status}
      </p>


      {order.items.map((item) => (

        <div key={item.productId}>

          <p>
            {item.productName}
          </p>

          <p>
            {item.unitPrice.toLocaleString()}円
            × {item.quantity}個
          </p>

          <p>
            小計：
            {item.subtotal.toLocaleString()}円
          </p>

        </div>

      ))}


      <h2>
        合計：
        {order.totalAmount.toLocaleString()}円
      </h2>

    </div>
  );
}

export default OrderDetail;