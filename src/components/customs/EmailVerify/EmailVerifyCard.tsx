/* eslint-disable react/no-unescaped-entities */
/* eslint-disable no-nested-ternary */
/* eslint-disable no-restricted-globals */

import { authLang } from '@/lib/lang/authLang';
import { useLocation } from 'react-router-dom';

const EmailVerifyCard = () => {
  const location = useLocation();

  const { state } = location;
  return (
    <div className="grid min-w-[300px] max-w-[400px] place-content-center rounded-lg pt-5 text-center">
      <div className="flex flex-col">
        {/* <div className="flex justify-center gap-4 mb-4">
          <AiFillCheckCircle className="text-3xl text-green-500" />
        </div> */}

        <div className="">
          <p className="pb-2 leading-normal">
            We sent an email to{' '}
            <span className="font-bold text-blue-500 underline">
              {state?.email}
            </span>{' '}
          </p>

          <p className="pb-4 leading-normal">{authLang.verify.details}</p>
        </div>
      </div>
    </div>
  );
};

export default EmailVerifyCard;
