// パスワード段階を通ったことの目印。ページを読み込み直すと消える。
let passwordStepDone = false;

export const markPasswordStepDone = () => {
  passwordStepDone = true;
};

export const hasPasswordStepDone = () => passwordStepDone;
