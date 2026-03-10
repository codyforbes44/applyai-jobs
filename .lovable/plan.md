

## Fix: CaptchaVerification infinite re-render loop

### Root Cause
In `PasswordResetDialog.tsx` (and likely `InterviewLauncher.tsx`), `onVerify` and `onError` are passed as inline arrow functions:
```tsx
onVerify={(token) => setCaptchaToken(token)}
onError={(error) => { ... }}
```

These create new function references every render. Inside `CaptchaVerification.tsx`, `renderWidget` depends on `[onVerify, onError]`, `loadScript` depends on `[renderWidget]`, and the `useEffect` depends on `[loadScript]`. New prop references → new callbacks → effect re-fires → widget re-renders → state update → repeat. Page freezes.

### Fix (single file change)

**File: `src/components/security/CaptchaVerification.tsx`**

Store `onVerify` and `onError` in refs instead of using them directly in `useCallback` dependency arrays. This breaks the cascade:

1. Add `onVerifyRef` and `onErrorRef` refs, updated each render
2. Use refs inside `renderWidget` instead of the props directly
3. Remove `onVerify` and `onError` from all `useCallback` dependency arrays

This is a standard React pattern for stable callbacks in effects.

