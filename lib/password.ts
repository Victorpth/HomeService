export function passwordStrength(password: string) {
  if (!password) {
    return 0;
  }

  const longEnough = password.length >= 8 && password.length <= 72;
  const hasLetter = /[A-Za-z]/.test(password);
  const hasNumber = /\d/.test(password);
  const mixedCase = /[a-z]/.test(password) && /[A-Z]/.test(password);
  const hasSymbol = /[^A-Za-z0-9]/.test(password);

  if (!longEnough || !hasLetter || !hasNumber) {
    return 1;
  }

  if (password.length >= 12 && mixedCase && hasSymbol) {
    return 3;
  }

  return 2;
}
