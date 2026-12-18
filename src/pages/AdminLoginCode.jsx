import { Link, useLocation, useNavigate } from "react-router-dom";
import CodeForm from "../components/CodeForm";
import { clearPasswordStepDone, hasPasswordStepDone, safeRedirect } from "../auth/loginStep";
import "./account/Account.css";

function AdminLoginCode() {
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <div className="account-page">
      <h1>認証コードの確認</h1>
      {hasPasswordStepDone("/api/admin") ? (
        <CodeForm
          basePath="/api/admin"
          loginPath="/admin/login"
          onDone={() => {
            clearPasswordStepDone("/api/admin");
            navigate(safeRedirect(location.state?.from, "/admin/products"), { replace: true });
          }}
        />
      ) : (
        <div className="account-form">
          <p className="account-error">もう一度ログインしてください</p>
          <Link to="/admin/login">ログイン画面へ</Link>
        </div>
      )}
    </div>
  );
}

export default AdminLoginCode;
