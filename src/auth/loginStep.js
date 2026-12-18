// パスワード段階を通ったことの目印。ページを読み込み直すと消える。
let passwordStepDone = false;

export const markPasswordStepDone = () => {
  passwordStepDone = true;
};

export const clearPasswordStepDone = () => {
  passwordStepDone = false;
};

// 遷移先は同じサイト内のパス（"/" 始まりで "//" ではない）だけ受け付ける。
export const safeRedirect = (target) =>
  typeof target === "string" && target.startsWith("/") && !target.startsWith("//")
    ? target
    : "/mypage";

export const hasPasswordStepDone = () => passwordStepDone;
