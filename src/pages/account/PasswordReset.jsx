import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiPost } from "../../api/client";
import { NETWORK_ERROR, PASSWORD_HINT, RATE_LIMITED, RESEND_HINT } from "../../account/messages";
import { normalizeCode } from "../../account/normalizeCode";
import "./Account.css";

const DONE_NOTICE =
  "パスワードを再設定しました。登録していたパスキーは削除されたので、必要ならログイン後に登録し直してください";

function PasswordReset() {
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(true);
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  const show = (text, error) => {
    setIsError(error);
    setMessage(text);
  };

  // ① コードの送信（再送も同じ API）。成功したら true を返す。
  const sendCode = async () => {
    setMessage("");
    setBusy(true);
    try {
      const response = await apiPost("/api/account/password-reset", { email });
      if (response.status === 200) {
        setCode("");
        const body = await response.json().catch(() => null);
        show(body?.message ?? "登録されていれば認証コードを送りました", false);
        return true;
      }
      if (response.status === 429) {
        show(RATE_LIMITED, true);
      } else if (response.status === 400) {
        show("メールアドレスを確認してください", true);
      } else {
        show(NETWORK_ERROR, true);
      }
    } catch {
      show(NETWORK_ERROR, true);
    } finally {
      setBusy(false);
    }
    return false;
  };

  const submitEmail = async (event) => {
    event.preventDefault();
    if (await sendCode()) {
      setStep(2);
    }
  };

  const submitReset = async (event) => {
    event.preventDefault();
    if (newPassword !== confirmPassword) {
      show("新しいパスワードが一致しません", true);
      return;
    }
    setMessage("");
    setBusy(true);
    try {
      const response = await apiPost("/api/account/password-reset/confirm", {
        email,
        code,
        newPassword,
      });
      if (response.status === 200) {
        navigate("/login", { state: { notice: DONE_NOTICE } });
        return;
      }
      if (response.status === 400) {
        const body = await response.json().catch(() => null);
        show(body?.message ?? "入力内容を確認してください", true);
      } else if (response.status === 429) {
        show(RATE_LIMITED, true);
      } else {
        show(NETWORK_ERROR, true);
      }
    } catch {
      show(NETWORK_ERROR, true);
    } finally {
      setBusy(false);
    }
  };

  const backToEmail = () => {
    setStep(1);
    setCode("");
    setNewPassword("");
    setConfirmPassword("");
    setMessage("");
  };

  const messageEl = message && (
    <p className={isError ? "account-error" : "account-notice"}>{message}</p>
  );

  return (
    <div className="account-page">
      <Link to="/" className="account-home-link">ホームへ戻る</Link>
      <h1>パスワードの再設定</h1>
      {step === 1 ? (
        <form className="account-form" onSubmit={submitEmail}>
          <p>登録したメールアドレスに認証コードを送ります</p>
          <input
            type="email"
            autoComplete="username"
            required
            aria-label="メールアドレス"
            placeholder="メールアドレス"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
          <button type="submit" disabled={busy}>コードを送る</button>
          {messageEl}
        </form>
      ) : (
        <form className="account-form" onSubmit={submitReset}>
          <p>{email} に届いた6桁のコードと、新しいパスワードを入力してください</p>
          <input
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            pattern="\d{6}"
            required
            aria-label="6桁のコード"
            placeholder="6桁のコード"
            value={code}
            onChange={(event) => setCode(normalizeCode(event.target.value))}
          />
          <label>
            新しいパスワード
            <input
              type="password"
              autoComplete="new-password"
              required
              value={newPassword}
              onChange={(event) => setNewPassword(event.target.value)}
            />
            <span className="account-hint">{PASSWORD_HINT}</span>
          </label>
          <label>
            新しいパスワード（確認）
            <input
              type="password"
              autoComplete="new-password"
              required
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
            />
          </label>
          <button type="submit" disabled={busy}>パスワードを再設定</button>
          <button
            type="button"
            className="account-sub-button"
            onClick={sendCode}
            disabled={busy}
          >
            コードを再送
          </button>
          <p className="account-hint">{RESEND_HINT}</p>
          <button
            type="button"
            className="account-sub-button"
            onClick={backToEmail}
            disabled={busy}
          >
            メールアドレスを変更する
          </button>
          {messageEl}
        </form>
      )}
      <p>
        <Link to="/login">ログイン画面へ戻る</Link>
      </p>
    </div>
  );
}

export default PasswordReset;
