export const errorLang = {
  name: 'Must be a valid name.',
  email: 'The email that you have entered is invalid.',
  invalidCreds:
    'Invalid User/Password Credentials. Please kindly check your credentials',
  googleError: `Can't sign in with Google`,
  registerError: `Unable to sign up your details.`,
  tryAgain: 'Please try again.',
  dontMatch: 'Passwords do not match',
  invalidEmail: 'Account not found. Please check your credentials.',
  fillRequiredFields: 'Please fill out all required fields',
  failedVerify: 'Verification Failed',
  verifyError: 'Something went wrong. Please contact the administrator.',
  verifyTokenError: 'We cant verify your account. Maybe token is invalid',
  folderNameTaken: 'Folder name already exists. Please try another name.',
  generateImageError:
    'Your request was rejected as a result of our safety system. Your prompt may contain text that is not allowed by our safety system.',
  generateImageLinkError: `Salina doesn't recognize links for generating images. To create images, provide text prompts instead.`,
  password: (validation: any) => {
    const { haveDigits, haveSpecialChar, haveUppercase, eightCharLong } =
      validation;

    const errors: Array<string> = [];
    if (!haveDigits) {
      errors.push('Password must have at least one digit.');
    }
    if (!haveSpecialChar) {
      errors.push('Password must have at least one special symbol.');
    }
    if (!haveUppercase) {
      errors.push('Password must have at least one uppercase character.');
    }
    if (!eightCharLong) {
      errors.push('Password must be 8 characters long.');
    }

    return errors;
  },
};
