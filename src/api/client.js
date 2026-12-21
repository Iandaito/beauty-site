export const API_BASE = "http://localhost:8080";

export async function apiGet(path) {
  return fetch(`${API_BASE}${path}`, { credentials: "include" });
}

// ログインの各段階のあとはサーバー側でトークンが作り直されるため、毎回取り直す。
// 取得に失敗したときは、その失敗した Response をそのまま返す。
async function postWithCsrf(path, contentType, body) {
  const csrfResponse = await apiGet("/api/csrf");
  if (!csrfResponse.ok) {
    return csrfResponse;
  }
  const csrf = await csrfResponse.json();

  const headers = { [csrf.headerName]: csrf.token };
  if (contentType) {
    headers["Content-Type"] = contentType;
  }

  return fetch(`${API_BASE}${path}`, {
    method: "POST",
    credentials: "include",
    headers,
    body,
  });
}

export function apiPost(path, body) {
  return postWithCsrf(
    path,
    "application/json",
    body === undefined ? undefined : JSON.stringify(body)
  );
}

export function apiPostForm(path, params) {
  return postWithCsrf(
    path,
    "application/x-www-form-urlencoded",
    new URLSearchParams(params)
  );
}
