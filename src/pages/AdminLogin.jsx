import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { apiPostForm } from "../api/client";
import { NETWORK_ERROR } from "../account/messages";
import { clearPasswordStepDone, markPasswordStepDone, safeRedirect } from "../auth/loginStep";
import PasskeyButton from "../components/PasskeyButton";
import "./account/Account.css";

function AdminLogin() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [passkeyBusy, setPasskeyBusy] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from;

  const login = async (event) => {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const response = await apiPostForm("/api/admin/login", { username, password });
      if (response.status === 200) {
        markPasswordStepDone("/api/admin");
        navigate("/admin/login/code", { state: { from } });
      } else if (response.status === 401) {
        setError("ユーザー名かパスワードが違うか、一時的にログインできません");
      } else if (response.status === 429) {
        setError("しばらく待ってから試してください");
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
      <h1>管理者ログイン</h1>
      <form className="account-form" onSubmit={login}>
        <input
          type="text"
          autoComplete="username"
          required
          aria-label="管理者ID"
          placeholder="管理者ID"
          value={username}
          onChange={(event) => setUsername(event.target.value)}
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
        basePath="/api/admin"
        disabled={busy}
        onBusyChange={setPasskeyBusy}
        onDone={() => {
          clearPasswordStepDone("/api/admin");
          navigate(safeRedirect(from, "/admin/products"), { replace: true });
        }}
      />
    </div>
  );
}

export default AdminLogin;
