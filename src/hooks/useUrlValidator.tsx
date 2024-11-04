/* eslint-disable consistent-return */
import { getLinkMetaData } from '@/dataServices/salina/getLinkMetaData';
import { IUrlMetadata } from '@/lib/typings/ISalina';
import { useUploadStore } from '@/zustand/stores/uploadStore';
import { useState } from 'react';
import { useMutation } from 'react-query';

export const useUrlValidator = () => {
  const { linkMetaData } = getLinkMetaData();
  const { setIsVerifyingLink } = useUploadStore();
  const {
    mutateAsync: getLinkMetaDataMutation,
    isLoading: isLoadingLinkMetaData,
    isSuccess: isValidationSuccess,
    reset,
  } = useMutation(linkMetaData);
  const [result, setResult] = useState<IUrlMetadata>();
  const [isSuccess, setIsSuccess] = useState(false);

  const getVideoMetadata = async (link: string) => {
    try {
      setIsVerifyingLink(true);

      const linkMedaDataResult = await getLinkMetaDataMutation({ link });

      setResult(linkMedaDataResult.data);
      setIsSuccess(linkMedaDataResult.success);
      setIsVerifyingLink(false);

      return linkMedaDataResult;
    } catch (error) {
      setIsVerifyingLink(false);

      console.error(error);
    }
  };

  return {
    getVideoMetadata,
    isLoadingLinkMetaData,
    result,
    isSuccess,
    isValidationSuccess,
    reset,
  };
};
