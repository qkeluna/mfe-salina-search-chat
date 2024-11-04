import { useAxios } from '@/hooks/useAxios';
import { IUrlMedaDataResponseSchema } from '@/lib/typings/ISalina';
import { SALINA } from '@/shared/endpoints/endpoints';

const { GET } = useAxios();

export const getLinkMetaData = () => {
  const linkMetaData = async ({ link }: { link: string }) => {
    const response = await GET<IUrlMedaDataResponseSchema>({
      url: SALINA.GET_LINK_METADATA,
      params: {
        url: link,
        fields: 'filesize_approx,is_live,was_live,duration',
      },
    });

    return response.data;
  };

  return {
    linkMetaData,
  };
};
