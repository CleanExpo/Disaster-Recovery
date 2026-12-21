const KEY = 'password-changed';

/** The reset page leaves this only after the server says the password changed. */
export function leavePasswordChangedNotice() {
  try {
    sessionStorage.setItem(KEY, 'yes');
  } catch {
    // Storage is off: the sign-in page simply says nothing.
  }
}

/** True once, straight after a password was changed in this tab. */
export function takePasswordChangedNotice(): boolean {
  try {
    const left = sessionStorage.getItem(KEY) === 'yes';
    sessionStorage.removeItem(KEY);
    return left;
  } catch {
    return false;
  }
}
