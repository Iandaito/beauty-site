import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { apiPostForm } from "../../api/client";
import { NETWORK_ERROR, RATE_LIMITED } from "../../account/messages";
import { clearPasswordStepDone, markPasswordStepDone, safeRedirect } from "../../auth/loginStep";
import PasskeyButton from "../../components/PasskeyButton";
import "./Account.css";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [passkeyBusy, setPasskeyBusy] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const response = await apiPostForm("/api/account/login", { email, password });
      if (response.status === 200) {
        markPasswordStepDone("/api/account");
        navigate("/login/code", { state: { from: location.state?.from } });
      } else if (response.status === 401) {
        setError("メールアドレスかパスワードが違うか、一時的にログインできません");
      } else if (response.status === 429) {
        setError(RATE_LIMITED);
      } else {
        setError(NETWORK_ERROR);
      }
    } catch {
      setError(NETWORK_ERROR);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="account-page">
      <Link to="/" className="account-home-link">ホームへ戻る</Link>
      <h1>ログイン</h1>
      {location.state?.registered && (
        <p className="account-notice">登録しました。ログインしてください</p>
      )}
      {location.state?.notice && (
        <p className="account-notice">{location.state.notice}</p>
      )}
      <form className="account-form" onSubmit={submit}>
        <input
          type="email"
          autoComplete="username"
          required
          aria-label="メールアドレス"
          placeholder="メールアドレス"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
        <input
          type="password"
          autoComplete="current-password"
          required
          aria-label="パスワード"
          placeholder="パスワード"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
        <button type="submit" disabled={busy || passkeyBusy}>ログイン</button>
        {error && <p className="account-error">{error}</p>}
      </form>
      <PasskeyButton
        mode="login"
        basePath="/api/account"
        disabled={busy}
        onBusyChange={setPasskeyBusy}
        onDone={() => {
          clearPasswordStepDone("/api/account");
          navigate(safeRedirect(location.state?.from), { replace: true });
        }}
      />
      <p>
        <Link to="/password-reset">パスワードを忘れた方</Link>
      </p>
      <p>
        はじめての方は <Link to="/register" state={{ from: location.state?.from }}>会員登録</Link>
      </p>
    </div>
  );
}

export default Login;
