import { Link } from "react-router-dom";
import { RESTART_MESSAGE } from "../account/messages";

// ログインの途中からやり直してもらう案内。会員と管理者で共用する。
function RestartLogin({ loginPath }) {
  return (
    <div className="account-form">
      <p className="account-error">{RESTART_MESSAGE}</p>
      <Link to={loginPath}>ログイン画面へ</Link>
    </div>
  );
}

export default RestartLogin;
