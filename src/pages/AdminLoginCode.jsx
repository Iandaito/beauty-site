import { useLocation, useNavigate } from "react-router-dom";
import CodeForm from "../components/CodeForm";
import RestartLogin from "../components/RestartLogin";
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
        <RestartLogin loginPath="/admin/login" />
      )}
    </div>
  );
}

export default AdminLoginCode;
