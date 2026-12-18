import { useState } from "react";
import { Link } from "react-router-dom";
import { apiPostForm, apiPost } from "../api/client";

export const NETWORK_ERROR =
  "通信に失敗しました。時間をおいてもう一度お試しください";

export const PASSWORD_HINT = "8文字以上、72バイト以下";

// 6桁コードの入力と再送。会員と管理者で共用する（basePath と loginPath で切り替え）。
function CodeForm({ basePath, loginPath, onDone }) {
  const [token, setToken] = useState("");
  const [message, setMessage] = useState("");
  const [restart, setRestart] = useState(false);
  const [isError, setIsError] = useState(true);
  const [busy, setBusy] = useState(false);
  const [resendRefused, setResendRefused] = useState(false);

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
        if (resendRefused) {
          setRestart(true);
        } else {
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
        setResendRefused(false);
        setIsError(false);
        setMessage("コードを再送しました");
      } else if (response.status === 429) {
        setResendRefused(true);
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
    return (
      <div className="account-form">
        <p className="account-error">もう一度ログインしてください</p>
        <Link to={loginPath}>ログイン画面へ</Link>
      </div>
    );
  }

  return (
    <form className="account-form" onSubmit={submit}>
      <p>メールに届いた6桁のコードを入力してください</p>
      <input
        type="text"
        inputMode="numeric"
        autoComplete="one-time-code"
        maxLength={6}
        aria-label="6桁のコード"
        placeholder="6桁のコード"
        value={token}
        onChange={(event) => setToken(event.target.value)}
      />
      <button type="submit" disabled={busy}>確認</button>
      <button type="button" className="account-sub-button" onClick={resend} disabled={busy}>
        コードを再送
      </button>
      <p className="account-hint">
        コードが届かない場合は1分ほど待ってから再送してください
      </p>
      {message && (
        <p className={isError ? "account-error" : "account-notice"}>{message}</p>
      )}
      <Link to={loginPath}>ログイン画面へ戻る</Link>
    </form>
  );
}

export default CodeForm;
