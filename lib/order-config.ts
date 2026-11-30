export function required(name: string) {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`Missing server setting: ${name}`);
  return value;
}

export function checkOrderConfig() {
  for (const key of ["GOOGLE_SHEET_ID", "GOOGLE_SERVICE_ACCOUNT_EMAIL", "GOOGLE_PRIVATE_KEY", "SMTP_HOST", "SMTP_PORT", "SMTP_USER", "SMTP_PASS", "BUSINESS_EMAIL", "EMAIL_FROM"]) required(key);
  const port = Number(required("SMTP_PORT"));
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error("Invalid SMTP port");
}
