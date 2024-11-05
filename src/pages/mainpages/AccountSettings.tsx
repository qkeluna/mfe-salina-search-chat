/* eslint-disable no-lonely-if */
/* eslint-disable no-extra-boolean-cast */
/* eslint-disable jsx-a11y/label-has-associated-control */
/* eslint-disable no-unsafe-optional-chaining */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
import { Pen, ProfileAvatar } from '@/assets/icons';
import ValidationError from '@/components/customs/FormFields/ValidationError';
import BodyText from '@/components/customs/Typography/BodyText';
import Heading from '@/components/customs/Typography/Heading';
import { Button, Input } from '@/components/ui';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { toast } from '@/components/ui/use-toast';
import { CONFIG } from '@/config/config';
import { forgotPasswordService } from '@/dataServices/auth/forgotPassword';
import { updateUserDetailService } from '@/dataServices/auth/updateUserDetails';
import { useGetUserDetails } from '@/dataServices/salina';
import { useFormValidation } from '@/hooks/useFormValidation';
import { isObjectTrue, isSomeObjectTrue } from '@/lib/helpers/stringHelpers';
import { ACCOUNT_SETTINGS } from '@/lib/lang/accountSettingsLang';
import { errorLang } from '@/lib/lang/errorLang';
import { toastLang } from '@/lib/lang/toastLang';
import { useAuthStore } from '@/zustand/stores/authStore';
import _ from 'lodash';
import { Eye, EyeOff } from 'lucide-react';
import { ChangeEvent, useRef, useState } from 'react';
import { useMutation } from 'react-query';

const AccountSettings = () => {
  // Retrieve user data and setter from the auth store
  const { user, setUser } = useAuthStore();
  const formRef = useRef<any>(null);

  // State hooks for managing component state
  const [isShowPassword, setIsShowPassword] = useState(false);
  const [isShowConfirmPassword, setIsShowConfirmPassword] = useState(false);
  const [passwordsMatch, setPasswordsMatch] = useState(true);
  const [uploadedProfile, setUploadedProfile] = useState<Object | null>(null);

  // State for avatar image URL
  const [avatar, setAvatar] = useState(
    `${
      user && user.profile_image && user.profile_image.includes('http')
        ? user.profile_image
        : `${CONFIG.API_URL}${user.profile_image}` || ''
    }`,
  );

  // Fetch user details
  const { userDetails } = useGetUserDetails();

  // Services for updating user details and changing password
  const { updateUserDetails } = updateUserDetailService();
  const { mutateAsync: mutateUserDetails, isLoading: updatingDetails } =
    useMutation(updateUserDetails);

  const { changePassword } = forgotPasswordService();
  const {
    mutateAsync: changePasswordMutation,
    isLoading: isLoadingChangePassword,
  } = useMutation(changePassword);

  // Custom hook for form validation
  const { validatePassword, passwordValidation } = useFormValidation();

  // State for form validation
  const [validate, setValidate] = useState({
    username: false,
    password: false,
    hasProfileUploaded: false,
    isPasswordMatch: false,
  });

  // Function to reset the form
  const resetForm = () => {
    const { password, confirmPassword } = formRef?.current;
    password.value = '';
    confirmPassword.value = '';
    setIsShowPassword(false);
    setUploadedProfile(null);

    setValidate({
      username: false,
      password: false,
      hasProfileUploaded: false,
      isPasswordMatch: false,
    });
  };

  const validateFormValues = () => {
    // setPasswordsMatch(true);

    const { password, username, confirmPassword } = formRef?.current;
    const passwordValue = password.value.trim();
    const userNameValue = username.value.trim();
    const confirmPasswordValue = confirmPassword.value.trim();

    setValidate({
      ...validate,
      username: userNameValue !== user?.username && !!userNameValue,
      hasProfileUploaded: uploadedProfile !== null,
    });

    if (uploadedProfile !== null && !passwordValue) {
      setValidate({
        ...validate,
        hasProfileUploaded: uploadedProfile !== null,
      });
    }

    if (passwordValue) {
      setValidate({
        ...validate,
        username: false,
        hasProfileUploaded: false,
        password: confirmPasswordValue === passwordValue && !!userNameValue,
      });

      if (
        !isObjectTrue(validatePassword(passwordValue)) &&
        confirmPasswordValue
      ) {
        const passwordValidations =
          confirmPasswordValue === passwordValue && !!userNameValue;

        setValidate({
          ...validate,
          password: passwordValidations,
        });
        setPasswordsMatch(
          passwordValidations && confirmPasswordValue === passwordValue,
        );
      }
    }
  };

  // * Debounce function to prevent too much rendering when form is changing
  const debounceHandler = _.debounce(validateFormValues, 250);

  const handleSubmitForm = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const { password, confirmPassword, username } = formRef?.current;

    const passwordValue = password.value.trim();
    const confirmPasswordValue = confirmPassword.value.trim();
    const usernameValue = username.value.trim();

    if (passwordValue !== confirmPasswordValue) {
      setPasswordsMatch(false);
      return;
    }

    const usernamePayload = {
      username: usernameValue,
      profile_image: uploadedProfile,
    };

    const updatePasswordPayload = {
      email: user?.email as string,
      password: passwordValue,
    };

    try {
      if (
        passwordsMatch &&
        !!passwordValue &&
        !!confirmPasswordValue &&
        user?.account_type !== 'google'
      ) {
        await changePasswordMutation(updatePasswordPayload);
      }

      if (validate.username || !!uploadedProfile) {
        await mutateUserDetails(usernamePayload);
      }

      const response = await userDetails();

      const newUsername: any = {
        ...user,
        username: response?.data?.username,
        profile_image: response?.data?.profile_image,
      };
      setUser(newUsername);
      toast({
        variant: 'success',
        title: toastLang.success,
        description: 'Profile successfully updated',
      });
      resetForm();
    } catch (errorResponse) {
      console.error(errorResponse);
    }
  };

  // Function to handle avatar upload
  const handleUploadAvatar = (e: ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    const selectedFileType = e.target.files?.[0].type;

    if (!selectedFileType?.includes('image')) {
      toast({
        variant: 'destructive',
        title: 'Incorrect Image Type',
        description: 'Must be an image',
      });
      return;
    }

    if (selectedFile) {
      const imgUrl = URL.createObjectURL(selectedFile);
      setAvatar(imgUrl);
      setUploadedProfile(selectedFile);

      // console.log(selectedFile);
      // const img = new Image();
      // console.log(img);
      // img.src = imgUrl;

      setValidate({
        ...validate,
        hasProfileUploaded: true,
      });
    }
  };

  return (
    <div className="rounded-lg p-4 sm:p-12 md:p-16 lg:p-20 bg-red-500/0 w-full">
      <div className="">
        <Heading level={3} className="font-semibold mb-8">
          {ACCOUNT_SETTINGS.heading}
        </Heading>

        <div className="w-[5rem] aspect-auto relative mb-[2rem] bg-red-500/0">
          <label
            htmlFor="upload-avatar"
            className="bg-black cursor-pointer z-10 rounded-full w-max p-[.5rem] absolute right-0 bottom-0 translate-x-[20%]"
          >
            <Pen className="w-[.9rem]" />
            <input
              id="upload-avatar"
              type="file"
              name="file"
              accept="image/*"
              onChange={handleUploadAvatar}
              hidden
            />
          </label>
          <Avatar className="w-full h-full !border-0">
            <AvatarImage
              className="object-cover "
              src={avatar}
              alt="user profile picture"
            />
            <AvatarFallback>
              <ProfileAvatar className="w-full" />
            </AvatarFallback>
          </Avatar>
          {/* {user?.profile_image || !!uploadedProfile ? (
            <img
              className="w-full aspect-square rounded-full object-cover"
              src={avatar}
              alt=""
            />
          ) : (
            <ProfileAvatar className="w-[5rem]" />
          )} */}
        </div>

        <form
          ref={formRef}
          onSubmit={handleSubmitForm}
          onChange={debounceHandler}
          action=""
        >
          <div className="grid gap-7 w-[min(60rem,_90%)] bg-red-500/0 text-text-paragraph">
            <div className="grid gap-4 grid-cols-[repeat(auto-fit,_minmax(15rem,_1fr))]">
              {/* USERNAME */}
              <div className="bg-red-500/0 flex flex-col gap-3">
                <p className="font-semibold">{ACCOUNT_SETTINGS.username}</p>
                <Input
                  id="username-input-settings"
                  className="truncate bg-background-main"
                  name="username"
                  type="text"
                  placeholder="Username"
                  defaultValue={user?.username}
                  maxLength={20}
                />
              </div>

              {/* EMAIL */}
              <div className="bg-red-500/0 flex flex-col gap-3">
                <p className="font-semibold">{ACCOUNT_SETTINGS.email}</p>
                <Input
                  id="email-input-settings"
                  className="bg-background-main"
                  disabled
                  name="email"
                  value={user?.email}
                  type="email"
                  placeholder={ACCOUNT_SETTINGS.placeHolders.email}
                />
              </div>
            </div>

            <div className="grid gap-4 grid-cols-[repeat(auto-fit,_minmax(10rem,_1fr))]">
              {/* OLD PASSWORD */}
              <div className="flex flex-col gap-3">
                <p className="font-semibold">{ACCOUNT_SETTINGS.password}</p>
                <div className={`relative w-full `}>
                  <Input
                    id="old-pass-input-settings"
                    disabled={user?.account_type === 'google'}
                    name="password"
                    type={isShowPassword ? 'text' : 'password'}
                    placeholder={ACCOUNT_SETTINGS.placeHolders.password}
                    className="pr-9 bg-background-main"
                  />
                  <div
                    onClick={() => setIsShowPassword((prev) => !prev)}
                    className="absolute top-1/2 right-2 -translate-y-1/2"
                  >
                    {isShowPassword ? (
                      <Eye className="w-5 cursor-pointer" />
                    ) : (
                      <EyeOff className="w-5 cursor-pointer" />
                    )}
                  </div>
                </div>
                <ValidationError
                  errorText={errorLang.password(passwordValidation)}
                  value={formRef?.current?.password?.value}
                  validate={validate}
                  inputName="password"
                  parentClassName="grid gap-1"
                />
                {!passwordsMatch && (
                  <BodyText
                    level={5}
                    className="!mb-0 whitespace-pre-line p-1 text-xs font-semibold leading-normal text-red-500"
                  >
                    {errorLang.dontMatch}
                  </BodyText>
                )}
              </div>

              {/* CONFIRM PASSWORD */}
              <div className="flex flex-col gap-3">
                <p className="font-semibold">{ACCOUNT_SETTINGS.newPassword}</p>
                <div className={`relative w-full  `}>
                  <Input
                    id="confirm-pass-input-settings"
                    disabled={user?.account_type === 'google'}
                    name="confirmPassword"
                    type={isShowConfirmPassword ? 'text' : 'password'}
                    placeholder={ACCOUNT_SETTINGS.placeHolders.confirmPassword}
                    className="pr-9 bg-background-main"
                  />
                  <div
                    onClick={() => setIsShowConfirmPassword((prev) => !prev)}
                    className="absolute top-1/2 right-2 -translate-y-1/2"
                  >
                    {isShowConfirmPassword ? (
                      <Eye className="w-5 cursor-pointer" />
                    ) : (
                      <EyeOff className="w-5 cursor-pointer" />
                    )}
                  </div>
                </div>
                {/* {!passwordsMatch && (
                  <BodyText
                    level={5}
                    className="!mb-0 whitespace-pre-line p-1 text-xs font-semibold leading-normal text-red-500"
                  >
                    {errorLang.dontMatch}
                  </BodyText>
                )} */}
              </div>
            </div>

            <Button
              id="save-button-settings"
              loading={updatingDetails || isLoadingChangePassword}
              disabled={
                !isSomeObjectTrue(validate) ||
                updatingDetails ||
                isLoadingChangePassword
              }
              className="justify-self-start"
            >
              Save Changes
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AccountSettings;
