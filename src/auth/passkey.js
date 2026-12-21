import { apiPost } from "../api/client";

// basePath は "/api/account"（会員）か "/api/admin"（管理者）。
// オプションは1回ごとに使い切りなので、毎回取り直す。

export const isPasskeySupported = () =>
  typeof window !== "undefined" &&
  typeof window.PublicKeyCredential === "function" &&
  typeof window.PublicKeyCredential.parseCreationOptionsFromJSON === "function" &&
  typeof window.PublicKeyCredential.parseRequestOptionsFromJSON === "function";

// 指紋・PIN の画面を閉じた／時間切れは "cancelled" として扱う。
const isCancel = (error) =>
  error?.name === "NotAllowedError" || error?.name === "AbortError";

// 例: "Windows のパスキー"。分からなければ "パスキー"。
const defaultLabel = () => {
  const platform = navigator.userAgentData?.platform;
  return platform ? `${platform} のパスキー` : "パスキー";
};

const fetchOptions = async (url) => {
  const response = await apiPost(url);
  if (response.status !== 200) return { status: response.status };
  return { options: await response.json() };
};

const isSessionEnded = (status) => status === 401 || status === 403;

// → "ok" | "cancelled" | "exists"（この端末に登録済み） | "login"（ログインが切れている） | "error"
export async function registerPasskey(basePath, label = defaultLabel()) {
  try {
    const { options, status } = await fetchOptions(`${basePath}/webauthn/register/options`);
    if (!options) return isSessionEnded(status) ? "login" : "error";

    let credential;
    try {
      credential = await navigator.credentials.create({
        publicKey: PublicKeyCredential.parseCreationOptionsFromJSON(options),
      });
    } catch (error) {
      if (isCancel(error)) return "cancelled";
      if (error?.name === "InvalidStateError") return "exists";
      return "error";
    }
    if (!credential) return "cancelled";

    const response = await apiPost(`${basePath}/webauthn/register`, {
      publicKey: { credential: credential.toJSON(), label },
    });
    if (response.status === 200) return "ok";
    return isSessionEnded(response.status) ? "login" : "error";
  } catch {
    return "error";
  }
}

// → "ok" | "cancelled" | "failed"（サーバーが 401） | "error"
export async function loginWithPasskey(basePath) {
  try {
    const { options } = await fetchOptions(`${basePath}/webauthn/authenticate/options`);
    if (!options) return "error";

    let credential;
    try {
      credential = await navigator.credentials.get({
        publicKey: PublicKeyCredential.parseRequestOptionsFromJSON(options),
      });
    } catch (error) {
      return isCancel(error) ? "cancelled" : "error";
    }
    if (!credential) return "cancelled";

    const response = await apiPost(`${basePath}/login/webauthn`, credential.toJSON());
    if (response.status === 200) return "ok";
    if (response.status === 401) return "failed";
    return "error";
  } catch {
    return "error";
  }
}
