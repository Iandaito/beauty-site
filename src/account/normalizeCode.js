// 全角数字を半角にし、数字以外を取り除く（6桁コード入力用）。
export const normalizeCode = (value) =>
  value
    .replace(/[０-９]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0))
    .replace(/\D/g, "");
