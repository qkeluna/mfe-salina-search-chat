/* eslint-disable @typescript-eslint/dot-notation */
/* eslint-disable consistent-return */
/* eslint-disable @typescript-eslint/return-await */
import {
  ICreateUploadLinksRequestPayload,
  ICreateUploadLinksResponsePayload,
} from '@/lib/typings/ISalina';
import axios from 'axios';
import { SALINA } from '@/shared/endpoints/endpoints';
import { useAxios } from './useAxios';

const { GET } = useAxios();

async function PromisedUploadRequest(
  url: string,
  file: any,
  cancelSource?: any,
) {
  const config = cancelSource
    ? {
        headers: {
          'Content-Type': 'application/binary',
        },
        cancelToken: cancelSource.token,
      }
    : {
        headers: {
          'Content-Type': 'application/binary',
        },
      };
  return await axios
    .put(`${url}`, file, config)
    .then((response) => {
      console.log('ETag', url, file, response.headers['etag']);
      if (response.headers) {
        return response.headers['etag'];
      }
    })
    .catch((err) => {
      throw new Error(err);
    });
}

const getUploadLinks = async (payload: ICreateUploadLinksRequestPayload) => {
  const response = await GET<ICreateUploadLinksResponsePayload>({
    url: SALINA.NEW_WORKFLOW.UPLOAD_VIDEO,
    params: payload,
  });
  return response.data;
};

export { PromisedUploadRequest, getUploadLinks };
