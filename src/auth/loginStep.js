// パスワード段階を通ったことの目印。API の基点（"/api/account" / "/api/admin"）ごとに持つ。
// ページを読み込み直すと消える。
const passwordStepDone = new Set();

export const markPasswordStepDone = (basePath) => {
  passwordStepDone.add(basePath);
};

export const clearPasswordStepDone = (basePath) => {
  passwordStepDone.delete(basePath);
};

export const hasPasswordStepDone = (basePath) => passwordStepDone.has(basePath);

// 遷移先は同じサイト内のパス（"/" 始まりで "//" ではない）だけ受け付ける。
export const safeRedirect = (target, fallback = "/mypage") =>
  typeof target === "string" && target.startsWith("/") && !target.startsWith("//")
    ? target
    : fallback;
