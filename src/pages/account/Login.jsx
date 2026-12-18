import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { apiPostForm } from "../../api/client";
import { NETWORK_ERROR } from "../../components/CodeForm";
import { markPasswordStepDone } from "../../auth/loginStep";
import "./Account.css";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const location = useLocation();

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    try {
      const response = await apiPostForm("/api/account/login", { email, password });
      if (response.status === 200) {
        markPasswordStepDone();
        navigate("/login/code", { state: { from: location.state?.from } });
      } else if (response.status === 401) {
        setError("メールアドレスかパスワードが違うか、一時的にログインできません");
      } else if (response.status === 429) {
        setError("しばらく待ってから試してください");
      } else {
        setError(NETWORK_ERROR);
      }
    } catch {
      setError(NETWORK_ERROR);
    }
  };

  return (
    <div className="account-page">
      <Link to="/" className="account-home-link">ホームへ戻る</Link>
      <h1>ログイン</h1>
      {location.state?.registered && (
        <p className="account-notice">登録しました。ログインしてください</p>
      )}
      <form className="account-form" onSubmit={submit}>
        <input
          type="email"
          autoComplete="username"
          placeholder="メールアドレス"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
        <input
          type="password"
          autoComplete="current-password"
          placeholder="パスワード"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
        <button type="submit">ログイン</button>
        {error && <p className="account-error">{error}</p>}
      </form>
      <p>
        はじめての方は <Link to="/register" state={location.state}>会員登録</Link>
      </p>
    </div>
  );
}

export default Login;
