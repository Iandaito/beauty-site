import { useState } from "react";
import { useLocation,useNavigate } from "react-router-dom";


function AdminLogin() {

  const [username, setUsername] =
    useState("");

  const [password, setPassword] =
    useState("");

  const [error, setError] =
    useState("");

  const navigate = useNavigate();

  const location =useLocation();

  const from = location.state?.from ?? "/admin/products";




  const login = async (event) => {

    event.preventDefault();

    try {

      // ① CSRFトークンを発行してもらう
      const csrfResponse =
        await fetch(
          "http://localhost:8080/api/csrf",
          {
            credentials: "include"
          }
        );


      if (!csrfResponse.ok) {

        throw new Error(
          "CSRFトークンの取得に失敗しました"
        );
      }


      // レスポンス本文も読み込む
      const csrf =
        await csrfResponse.json();

      console.log(
        "csrf:",
        csrf
      );





      // ③ username/passwordを
      // フォーム形式に変換
      const body =
        new URLSearchParams();


      body.append(
        "username",
        username
      );

      body.append(
        "password",
        password
      );



      const response =
        await fetch(
          "http://localhost:8080/api/admin/login",
          {
            method: "POST",

            credentials: "include",

            headers: {
              "Content-Type":
                "application/x-www-form-urlencoded",
              [csrf.headerName]:
                csrf.token
            },

            body: body
          }
        );


      console.log(
        "login status:",
        response.status
      );

      if(response.status === 429){
        setError("不正なログインを検出して為、このユーザからのアクセスをブロックいたしました。");
        return;
      }

      if (!response.ok) {

        setError(
          "管理者IDまたはパスワードが違います"
        );

        return;
      }


      // ⑤ ログイン成功
      navigate(
        from,{ replace: true}
      );


    } catch (error) {

      console.error(error);

      setError(
        "ログイン処理に失敗しました"
      );
    }

    
  };


  return (
    <div>

      <h1>管理者ログイン</h1>


      <form onSubmit={login}>

        <input
          type="text"
          placeholder="管理者ID"
          value={username}
          onChange={(event) =>
            setUsername(
              event.target.value
            )
          }
        />


        <input
          type="password"
          placeholder="パスワード"
          value={password}
          onChange={(event) =>
            setPassword(
              event.target.value
            )
          }
        />


        <button type="submit">
          ログイン
        </button>

      </form>


      {error && (
        <p>{error}</p>
      )}

    </div>
  );
}

export default AdminLogin;
