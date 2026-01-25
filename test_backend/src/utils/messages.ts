export enum Messages {
  // AUTH
  REGISTER_OK = "Registration ok",
  LOGIN_OK = "Login ok",
  LOGOUT_OK = "Logout ok",
  PASSWORD_INVALID = "Invalid password",
  NAME_REQUIRED = "Name required",
  EMAIL_REQUIRED = "Email required",
  PASSWORD_REQUIRED = "Password required",

  // OTP
  OTP_SENT = "OTP sent",
  OTP_INVALID = "Invalid OTP",
  OTP_EXPIRED = "OTP expired",
  OTP_REQUIRED = "OTP is required",
  OTP_SEND_FAILED = "Failed to send OTP",
  OTP_ALREADY_USED = "OTP already used",
  CHALLENGE_INVALID = "Invalid challend",
  CHALLENGE_EXPIRED = "Challeng expired",

  // 2FA
  TWO_FA_CREATED = "2FA created",
  TWO_FA_ACTIVATED = "2FA activated",
  TWO_FA_INVALID = "2FA invalid",
  TWO_FA_ALREADY_ENABLED = "2FA already enabled",
  TWO_FA_NOT_INITIALIZED = "2FA not initialized",
  TWO_FA_INVALID_CODE = "2FA invalid code",

  // TOKENS (ACCESS / REFRESH / ACTIVATION)
  TOKEN_CREATED = "Token created",
  TOKEN_MISSING = "Token is missing",
  TOKEN_INVALID = "Invalid token",
  TOKEN_EXPIRED = "Token expired",
  TOKEN_REVOKED = "Token revoked",
  TOKEN_NOT_FOUND = "Token not found",
  TOKEN_MISMATCH = "Token mismatch",
  REFRESH_TOKEN_REQUIRED = "Refresh token is required",
  ACCESS_TOKEN_REQUIRED = "Access token is required",
  TOKEN_INVALID_OR_EXPIRED = "Invalid or expired token",
  TOKEN_INVALID_FORMAT="Format of token is invalid",

  // SESSION
  SESSION_NOT_FOUND = "Session not found",
  SESSION_CREATED = "Session created",

  // ACTIVATION
  ACCOUNT_ACTIVATED = "Account activated",
  ALREADY_ACTIVE = "Account already active",
  ACTIVATION_FAILED = "Activation failed",
  LINK_EXPIRED = "Link expired",

  // ACCOUNT
  ACCOUNT_NOT_FOUND = "Account not found",
  PROFILE_IMAGE_UPLOADED = "Profile image uploaded",
  FILE_MISSING = "No file provided",
  FILE_INVALID = "Invalid file type",

  // ZOS
  VALIDATION_ERROR = "Validation error",

  // GENERIC
  SERVER_ERROR = "Server error",

  // EMAIL
  EMAIL_ALREADY_REGISTERED = "Email already registered",
  EMAIL_FAILED_SEND = "Failed to send email",
  EMAIL_INVALID = "Invalid email",

  // PLAN
  PLAN_NOT_FOUND = "Plan not found",

  // STRIPE
  CUSTOMER_NOT_FOUND = "Customer not found",
  ALREADY_EXIST = "Customer already exist",
  CUSTOMER_CREATION_FAILED = "Customer creation failded",
  NO_CUSTOMER_ASSOCIATED = "No customer associated",
  CLIENT_SECRET = "Client secret",
  SETUP_INTENT_MISSING = "SetupIntent client_secret missing",
  PLAN_INVALID = "Invalid plan",
  SUBSCRIPTION_CREATED = "Subscription created",
  SUBSCRIPTION_UPDATED = "Subsciption updated",
}
