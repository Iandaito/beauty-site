import { Link, useLocation, useNavigate } from "react-router-dom";
import CodeForm from "../../components/CodeForm";
import { clearPasswordStepDone, hasPasswordStepDone, safeRedirect } from "../../auth/loginStep";
import "./Account.css";

function LoginCode() {
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <div className="account-page">
      <h1>認証コードの確認</h1>
      {hasPasswordStepDone("/api/account") ? (
        <CodeForm
          basePath="/api/account"
          loginPath="/login"
          onDone={() => {
            clearPasswordStepDone("/api/account");
            navigate(safeRedirect(location.state?.from), { replace: true });
          }}
        />
      ) : (
        <div className="account-form">
          <p className="account-error">もう一度ログインしてください</p>
          <Link to="/login">ログイン画面へ</Link>
        </div>
      )}
    </div>
  );
}

export default LoginCode;
