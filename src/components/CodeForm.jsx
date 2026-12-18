import { useState } from "react";
import { Link } from "react-router-dom";
import { apiPostForm, apiPost } from "../api/client";

export const NETWORK_ERROR =
  "通信に失敗しました。時間をおいてもう一度お試しください";

// 6桁コードの入力と再送。会員と管理者で共用する（basePath と loginPath で切り替え）。
function CodeForm({ basePath, loginPath, onDone }) {
  const [token, setToken] = useState("");
  const [message, setMessage] = useState("");
  const [restart, setRestart] = useState(false);
  const [resendRefused, setResendRefused] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setMessage("");
    try {
      const response = await apiPostForm(`${basePath}/login/code`, { token });
      if (response.status === 200) {
        onDone();
      } else if (response.status === 401) {
        if (resendRefused) {
          setRestart(true);
        } else {
          setMessage("認証コードが正しくないか、有効期限が切れています");
        }
      } else {
        setMessage(NETWORK_ERROR);
      }
    } catch {
      setMessage(NETWORK_ERROR);
    }
  };

  const resend = async () => {
    setMessage("");
    try {
      const response = await apiPost(`${basePath}/login/code/resend`);
      if (response.status === 200) {
        setResendRefused(false);
        setMessage("コードを再送しました");
      } else if (response.status === 429) {
        setResendRefused(true);
        setMessage("しばらく待ってから再送してください");
      } else if (response.status === 401) {
        setRestart(true);
      } else {
        setMessage(NETWORK_ERROR);
      }
    } catch {
      setMessage(NETWORK_ERROR);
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
        placeholder="6桁のコード"
        value={token}
        onChange={(event) => setToken(event.target.value)}
      />
      <button type="submit">確認</button>
      <button type="button" className="account-sub-button" onClick={resend}>
        コードを再送
      </button>
      <p className="account-hint">
        コードが届かない場合は1分ほど待ってから再送してください
      </p>
      {message && <p className="account-error">{message}</p>}
    </form>
  );
}

export default CodeForm;
