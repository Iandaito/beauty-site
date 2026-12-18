import { useEffect, useState } from "react";
import {
  useNavigate,
  Link
} from "react-router-dom";
import PasskeyButton from "../components/PasskeyButton";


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
          { replace: true,
            state: {from: "/admin/products"}
           }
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

        if(response.status ===400){
          setMessage("商品・価格（１円以上）・在庫（０以上）を確認してください")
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
  const logout = async () => {
  try {
    const csrfResponse = await fetch("http://localhost:8080/api/csrf", {
      credentials: "include"
    });
    if (!csrfResponse.ok) throw new Error("CSRFトークンを取得できませんでした");
    const csrf = await csrfResponse.json();

    const response = await fetch("http://localhost:8080/api/admin/logout", {
      method: "POST",
      credentials: "include",
      headers: { [csrf.headerName]: csrf.token }
    });
    if (!response.ok) throw new Error("ログアウトに失敗しました");

    navigate("/admin/login", { replace: true });
  } catch (error) {
    console.error(error);
    setMessage("ログアウトに失敗しました");
  }
};

  return (

    <div>

      <Link to="/">
        ホームへ戻る
      </Link>


    <Link to="/orders">注文一覧</Link>
    <button type="button" onClick={logout}>ログアウト</button>
    <PasskeyButton mode="register" basePath="/api/admin" />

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