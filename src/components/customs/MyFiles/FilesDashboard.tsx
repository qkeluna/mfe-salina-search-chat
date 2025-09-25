import { cn } from '@/lib/utils';
import { useFolderStore } from '@/zustand/stores/folderStore';
import { useUploadStore } from '@/zustand/stores/uploadStore';
import { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import AllFiles from './AllFiles';
import AllFolders from './AllFolders';
import UploadCard from './UploadCard';

interface FilesDashboardProps {
  isModal?: boolean;
}

const FilesDashboard = ({ isModal }: FilesDashboardProps) => {
  const [searchParams] = useSearchParams();
  // const { pathname } = useLocation();
  const typeFromParams = searchParams.get('type');
  const { folder } = useFolderStore();
  const { uploadToApp, clearUploadToApp } = useUploadStore();

  useEffect(() => {
    return () => {
      // if (pathname !== '/files') {
      //   console.log('clear upload');
      // }
      clearUploadToApp();
    };
  }, []);

  return (
    <>
      {/* FOLDERS */}
      <AllFolders isModal={isModal} />

      {/* FILES */}
      {typeFromParams !== 'folders' && (
        <div className="mt-4">
          {folder.hasFolders && (
            <p
              className={cn(
                'mb-3 text-xl font-semibold text-text-paragraph',
                isModal && 'text-base',
              )}
            >
              Files
            </p>
          )}

          <div className={cn('mt-3', isModal && 'hidden')}>
            {uploadToApp.UploadedFiles.length !== 0 &&
              uploadToApp.UploadedFiles.map((item) => {
                return (
                  <UploadCard
                    uploadFrom="myFiles"
                    key={item.title}
                    upload={item}
                  />
                );
              })}
          </div>

          <AllFiles />
        </div>
      )}
    </>
  );
};

export default FilesDashboard;
