import { useState } from "react";
import { Link } from "react-router-dom";
import { apiPostForm, apiPost } from "../api/client";
import { NETWORK_ERROR, RESEND_HINT } from "../account/messages";
import { normalizeCode } from "../account/normalizeCode";
import RestartLogin from "./RestartLogin";

// 1回のコードで試せる回数。超えるとサーバー側でパスワードの段階が破棄される。
const MAX_ATTEMPTS = 5;

// 6桁コードの入力と再送。会員と管理者で共用する（basePath と loginPath で切り替え）。
function CodeForm({ basePath, loginPath, onDone }) {
  const [token, setToken] = useState("");
  const [message, setMessage] = useState("");
  const [restart, setRestart] = useState(false);
  const [isError, setIsError] = useState(true);
  const [busy, setBusy] = useState(false);
  const [failures, setFailures] = useState(0);

  const fail = (text) => {
    setIsError(true);
    setMessage(text);
  };

  const submit = async (event) => {
    event.preventDefault();
    setMessage("");
    setBusy(true);
    try {
      const response = await apiPostForm(`${basePath}/login/code`, { token });
      if (response.status === 200) {
        onDone();
      } else if (response.status === 401) {
        if (failures + 1 >= MAX_ATTEMPTS) {
          setRestart(true);
        } else {
          setFailures(failures + 1);
          fail("認証コードが正しくないか、有効期限が切れています");
        }
      } else {
        fail(NETWORK_ERROR);
      }
    } catch {
      fail(NETWORK_ERROR);
    } finally {
      setBusy(false);
    }
  };

  const resend = async () => {
    setMessage("");
    setBusy(true);
    try {
      const response = await apiPost(`${basePath}/login/code/resend`);
      if (response.status === 200) {
        setFailures(0);
        setToken("");
        setIsError(false);
        setMessage("コードを再送しました");
      } else if (response.status === 429) {
        fail("しばらく待ってから再送してください");
      } else if (response.status === 401) {
        setRestart(true);
      } else {
        fail(NETWORK_ERROR);
      }
    } catch {
      fail(NETWORK_ERROR);
    } finally {
      setBusy(false);
    }
  };

  if (restart) {
    return <RestartLogin loginPath={loginPath} />;
  }

  return (
    <form className="account-form" onSubmit={submit}>
      <p>メールに届いた6桁のコードを入力してください</p>
      <input
        type="text"
        inputMode="numeric"
        autoComplete="one-time-code"
        maxLength={6}
        required
        pattern="\d{6}"
        aria-label="6桁のコード"
        placeholder="6桁のコード"
        value={token}
        onChange={(event) => setToken(normalizeCode(event.target.value))}
      />
      <button type="submit" disabled={busy}>確認</button>
      <button type="button" className="account-sub-button" onClick={resend} disabled={busy}>
        コードを再送
      </button>
      <p className="account-hint">{RESEND_HINT}</p>
      {message && (
        <p className={isError ? "account-error" : "account-notice"}>{message}</p>
      )}
      <Link to={loginPath}>ログイン画面へ戻る</Link>
    </form>
  );
}

export default CodeForm;
