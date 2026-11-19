import { useEffect, useState } from "react";
import {
  useNavigate,
  Link
} from "react-router-dom";


function AdminProducts() {

  const [products, setProducts] =
    useState([]);

  const [message, setMessage] =
    useState("");

  const [isCheckingAuth, setIsCheckingAuth] =
    useState(true);

  const navigate = useNavigate();


  useEffect(() => {

    const checkLogin = async () => {

      try {

        // ① 管理者としてログイン済みか確認
        const authResponse =
          await fetch(
            "http://localhost:8080/api/admin/me",
            {
              credentials: "include"
            }
          );


        if (!authResponse.ok) {

          navigate(
            "/admin/login",
            { replace: true }
          );

          return;
        }


        // ② 商品情報取得
        const productResponse =
          await fetch(
            "http://localhost:8080/api/products",
            {
              credentials: "include"
            }
          );


        if (!productResponse.ok) {

          throw new Error(
            "商品情報を取得できませんでした"
          );
        }


        const data =
          await productResponse.json();


        setProducts(data);


      } catch (error) {

        console.error(error);

        navigate(
          "/admin/login",
          { replace: true }
        );


      } finally {

        setIsCheckingAuth(false);
      }

    };


    checkLogin();

  }, [navigate]);


  if (isCheckingAuth) {

    return (
      <p>
        ログイン状態を確認しています...
      </p>
    );
  }


  const changeProduct = (
    id,
    field,
    value
  ) => {

    setProducts(

      products.map((product) =>

        product.id === id

          ? {
              ...product,

              [field]:
                field === "name"
                  ? value
                  : Number(value)
            }

          : product

      )
    );
  };


  const saveProduct =
    async (product) => {

      try {

        // ③ CSRFトークン取得
        const csrfResponse =
          await fetch(
            "http://localhost:8080/api/csrf",
            {
              credentials: "include"
            }
          );


        if (!csrfResponse.ok) {

          throw new Error(
            "CSRFトークンを取得できませんでした"
          );
        }


        const csrf =
          await csrfResponse.json();


        // ④ 商品更新
        const response =
          await fetch(
            `http://localhost:8080/api/admin/products/${product.id}`,
            {
              method: "PUT",

              credentials: "include",

              headers: {

                "Content-Type":
                  "application/json",

                [csrf.headerName]:
                  csrf.token
              },

              body: JSON.stringify({

                name: product.name,

                price: product.price,

                stock: product.stock
              })
            }
          );


        if (response.status === 401) {

          navigate(
            "/admin/login"
          );

          return;
        }


        if (!response.ok) {

          throw new Error(
            "商品更新に失敗しました"
          );
        }


        setMessage(
          `${product.name}を更新しました`
        );


      } catch (error) {

        console.error(error);

        setMessage(
          "更新に失敗しました"
        );
      }
    };


  return (

    <div>

      <Link to="/">
        ホームへ戻る
      </Link>


      <h1>
        商品管理
      </h1>


      {message && (
        <p>{message}</p>
      )}


      {products.map((product) => (

        <div
          key={product.id}
          className="admin-product-card"
        >

          <p>
            商品ID：{product.id}
          </p>


          <label>

            商品名

            <input
              value={product.name}

              onChange={(event) =>
                changeProduct(
                  product.id,
                  "name",
                  event.target.value
                )
              }
            />

          </label>


          <label>

            価格

            <input
              type="number"
              value={product.price}

              onChange={(event) =>
                changeProduct(
                  product.id,
                  "price",
                  event.target.value
                )
              }
            />

          </label>


          <label>

            在庫

            <input
              type="number"
              value={product.stock}

              onChange={(event) =>
                changeProduct(
                  product.id,
                  "stock",
                  event.target.value
                )
              }
            />

          </label>


          <button
            onClick={() =>
              saveProduct(product)
            }
          >
            保存
          </button>

        </div>

      ))}

    </div>
  );
}


export default AdminProducts;