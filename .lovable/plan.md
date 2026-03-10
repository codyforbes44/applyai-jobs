

## Add "Forgot Password" to Admin Login Page

The admin login form (rendered when `isAdminMode` is true in `src/pages/Auth.tsx`, lines 317-352) currently only has the sign-in form and a "Go to regular sign in" link. It's missing the "Forgot your password?" button that the regular sign-in form has.

### Change

**File: `src/pages/Auth.tsx`** (lines ~346-351)

Add a "Forgot your password?" button between the "Sign In as Administrator" button and the "Not an administrator?" text, reusing the existing `showPasswordReset` state and `PasswordResetDialog` component that already exist on this page.

The button will be styled consistently with the regular sign-in's forgot password link, and will open the same `PasswordResetDialog` that handles sending the reset email via `supabase.auth.resetPasswordForEmail`.

No new components or database changes needed -- this is a one-line addition to the admin form's JSX.

