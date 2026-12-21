import { useState } from "react";
import { NETWORK_ERROR, RESTART_MESSAGE } from "../account/messages";
import { isPasskeySupported, loginWithPasskey, registerPasskey } from "../auth/passkey";
import "../pages/account/Account.css";

const MESSAGES = {
  cancelled: "キャンセルしました",
  exists: "この端末のパスキーはすでに登録されています",
  login: RESTART_MESSAGE,
  failed: "パスキーでログインできませんでした",
  error: NETWORK_ERROR,
};

// mode="login" は成功で onDone()、mode="register" は成功で「パスキーを登録しました」を出す。
// basePath は "/api/account" か "/api/admin"。使えないブラウザでは何も描かない。
// disabled と onBusyChange で、同じ画面のほかのボタンと操作中の状態を合わせられる。
function PasskeyButton({ mode, basePath, onDone, disabled = false, onBusyChange }) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(true);

  if (!isPasskeySupported()) return null;

  const changeBusy = (value) => {
    setBusy(value);
    onBusyChange?.(value);
  };

  const run = async () => {
    setMessage("");
    changeBusy(true);
    const result =
      mode === "register" ? await registerPasskey(basePath) : await loginWithPasskey(basePath);
    changeBusy(false);

    if (result === "ok") {
      if (mode === "register") {
        setIsError(false);
        setMessage("パスキーを登録しました");
      }
      onDone?.();
      return;
    }
    setIsError(true);
    setMessage(MESSAGES[result] ?? NETWORK_ERROR);
  };

  return (
    <div className="account-form">
      <button
        type="button"
        className="account-sub-button"
        onClick={run}
        disabled={busy || disabled}
      >
        {mode === "register" ? "パスキーを登録" : "パスキーでログイン"}
      </button>
      {message && (
        <p className={isError ? "account-error" : "account-notice"}>{message}</p>
      )}
    </div>
  );
}

export default PasskeyButton;
