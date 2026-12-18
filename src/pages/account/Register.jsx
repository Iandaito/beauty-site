import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { apiPost } from "../../api/client";
import { NETWORK_ERROR, PASSWORD_HINT, RATE_LIMITED } from "../../account/messages";
import "./Account.css";

const FIELDS = [
  { name: "email", type: "email", label: "メールアドレス", autoComplete: "username" },
  { name: "password", type: "password", label: "パスワード", autoComplete: "new-password" },
  { name: "name", type: "text", label: "お名前", autoComplete: "name" },
  { name: "address", type: "text", label: "住所", autoComplete: "street-address" },
  { name: "phoneNumber", type: "tel", label: "電話番号", autoComplete: "tel" },
];

function Register() {
  const [values, setValues] = useState({
    email: "", password: "", name: "", address: "", phoneNumber: "",
  });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const response = await apiPost("/api/account/register", values);
      if (response.status === 201) {
        navigate("/login", { state: { from: location.state?.from, registered: true } });
      } else if (response.status === 409) {
        const body = await response.json().catch(() => null);
        setError(body?.message ?? "このメールアドレスは登録できません");
      } else if (response.status === 429) {
        setError(RATE_LIMITED);
      } else if (response.status === 400) {
        const body = await response.json().catch(() => null);
        setError(body?.message ?? "入力内容を確認してください");
      } else {
        setError(NETWORK_ERROR);
      }
    } catch {
      setError(NETWORK_ERROR);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="account-page">
      <Link to="/" className="account-home-link">ホームへ戻る</Link>
      <h1>会員登録</h1>
      <form className="account-form" onSubmit={submit}>
        {FIELDS.map((field) => (
          <label key={field.name}>
            {field.label}
            <input
              type={field.type}
              autoComplete={field.autoComplete}
              required
              value={values[field.name]}
              onChange={(event) =>
                setValues({ ...values, [field.name]: event.target.value })
              }
            />
            {field.name === "password" && (
              <span className="account-hint">{PASSWORD_HINT}</span>
            )}
          </label>
        ))}
        <button type="submit" disabled={busy}>登録</button>
        {error && <p className="account-error">{error}</p>}
      </form>
      <p>
        登録済みの方は <Link to="/login" state={{ from: location.state?.from }}>ログイン</Link>
      </p>
    </div>
  );
}

export default Register;
