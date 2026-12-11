export interface PasswordRequirement {
  id: string;
  label: string;
  test: (pw: string) => boolean;
}

export const PASSWORD_REQUIREMENTS: PasswordRequirement[] = [
  {
    id: "length",
    label: "At least 8 characters",
    test: (pw: string) => pw.length >= 8,
  },
  {
    id: "uppercase",
    label: "One uppercase letter (A-Z)",
    test: (pw: string) => /[A-Z]/.test(pw),
  },
  {
    id: "lowercase",
    label: "One lowercase letter (a-z)",
    test: (pw: string) => /[a-z]/.test(pw),
  },
  {
    id: "number",
    label: "One number (0-9)",
    test: (pw: string) => /\d/.test(pw),
  },
  {
    id: "special",
    label: "One special character (!@#$%^&*...)",
    test: (pw: string) => /[^A-Za-z0-9]/.test(pw),
  },
];
