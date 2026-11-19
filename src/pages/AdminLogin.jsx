import { useState } from "react";
import { useNavigate } from "react-router-dom";


function AdminLogin() {

  const [username, setUsername] =
    useState("");

  const [password, setPassword] =
    useState("");

  const [error, setError] =
    useState("");

  const navigate = useNavigate();


  // Cookieから指定した値を取得する
  const getCookie = (name) => {

    const cookies =
      document.cookie.split("; ");

    const cookie =
      cookies.find(
        (cookie) =>
          cookie.startsWith(name + "=")
      );

    return cookie
      ? decodeURIComponent(
          cookie.split("=")[1]
        )
      : null;
  };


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


      // ② Cookieに保存されたXSRF-TOKENを取得
      const csrfToken =
        getCookie("XSRF-TOKEN");


      console.log(
        "CookieのCSRFトークン:",
        csrfToken
      );


      if (!csrfToken) {

        throw new Error(
          "XSRF-TOKEN Cookieが取得できません"
        );
      }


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


      // ④ ログイン
      const response =
        await fetch(
          "http://localhost:8080/api/admin/login",
          {
            method: "POST",

            credentials: "include",

            headers: {

              "Content-Type":
                "application/x-www-form-urlencoded",

              "X-XSRF-TOKEN":
                csrfToken
            },

            body: body
          }
        );


      console.log(
        "login status:",
        response.status
      );


      if (!response.ok) {

        setError(
          "管理者IDまたはパスワードが違います"
        );

        return;
      }


      // ⑤ ログイン成功
      navigate(
        "/admin/products"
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
