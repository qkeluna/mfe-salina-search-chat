/* eslint-disable no-underscore-dangle */
import { useFolderService } from '@/dataServices/bebot/folder';
import { isValidObjectId } from '@/lib/helpers/boolHelpers';
import { ViewCollection } from '@/pages/mainpages';
import { useEffect } from 'react';
import { useParams } from 'react-router-dom';

const ViewCollectionRedirect = () => {
  const { collection } = useParams();
  const { getInfiniteFolders } = useFolderService();

  const isCollectionValid = collection
    ? isValidObjectId(collection)
    : undefined;

  const { data: foldersData } = getInfiniteFolders(
    { folder_type: 'chat_room', sort: 'date-created-desc' },
    true,
  );

  const isFolderExisting =
    isCollectionValid &&
    foldersData?.pages?.some((page) =>
      page.data.some((folder) => folder._id === collection),
    );

  useEffect(() => {
    if (!isCollectionValid || !isFolderExisting) {
      window.location.href = '/home';
    }
  }, [isCollectionValid, isFolderExisting]);

  if (!isCollectionValid || !isFolderExisting) {
    return null;
  }

  return <ViewCollection />;
};

export default ViewCollectionRedirect;
