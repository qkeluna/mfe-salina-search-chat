/* eslint-disable @typescript-eslint/no-unused-expressions */
import { ReactNode } from 'react';

export const authLang = {
  placeholders: {
    email: 'Email',
    password: 'Password',
    rembember: 'Remember Me',
    fname: 'First Name',
    lname: 'Last Name',
    newPassword: 'New Password',
    confirmPassword: 'Confirm Password',
    username: 'Username',
    userEmail: 'Username or Email',
  },
  login: {
    type: 'Login',
    heading: 'Login',
    subHeading: 'Enter your email below to log in.',
    forgotPass: 'Forgot Password',
    google: 'Continue with Google',
    create: 'Create an Account',
    remember: 'Remember Me',
    agreement: 'By logging in, you agree to the',
  },
  forgotPass: {
    type: 'Send Reset Link',
    heading: 'Reset your password',
    subHeading: 'Enter your email below to send a reset link.',
    success: 'Please check your email for reset link.',
  },
  changePass: {
    heading: 'Reset your password',
    type: 'Reset Password',
    success:
      'Your password has been successfully changed, please login your account.',
  },
  register: {
    type: 'Sign up',
    heading: 'Sign up',
    subHeading: 'Enter your details below to create your account.',
    agreement: 'By signing up, you agree to the',
    termsService: 'Terms of Service',
    privacy: 'Privacy Policy',
    google: 'Sign up with Google',
    success: `Thanks for signing up! Please check your email to verify your account.`,
  },
  verify: {
    heading: 'Verify your email',
    step: (email: ReactNode) => {
      return `Please check your email ${email} for a verification link.`;
    },
    details: `Click the link inside to get started.`,
    resend: (time?: number) =>
      `Resend verification email ${time ? `(${time})` : ''}`,
    success: 'Email has been sent.',
  },
  accountVerify: {
    verified: 'Account Verified',
    alreadyVerified: 'Your account is already verified.',
    verifiying: 'Verifying your account...',
    verifyingMessage: 'Verifying your account. Please wait',
    success: 'Your account has been successfully verified',
  },
  createAccount: 'Create an Account',
  accountExist: 'Already have an account? Login',
  backToLogin: 'Back to login',
};
