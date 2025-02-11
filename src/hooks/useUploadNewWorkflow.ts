/* eslint-disable @typescript-eslint/dot-notation */
/* eslint-disable consistent-return */
/* eslint-disable @typescript-eslint/return-await */
import axios from 'axios';

async function PromisedUploadRequest(url: string, file: any) {
  return await axios
    .put(`${url}`, file, {
      headers: {
        'Content-Type': 'application/binary',
      },
    })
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

export { PromisedUploadRequest };
