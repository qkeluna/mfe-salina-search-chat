/* eslint-disable @typescript-eslint/no-unused-vars */
import { Button, Input } from '@/components/ui';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Switch } from '@/components/ui/switch';
import { homeLang } from '@/lib/lang/homeLang';
import { useMainStore } from '@/zustand/stores/mainStore';
import { useRef } from 'react';
import { File, Playlist, SalinaBot, ThreeVerticalDots } from '@/assets/icons';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from '@/components/ui/hover-card';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { CONFIG } from '@/config/config';
import useUpload from '@/hooks/useUpload';
import { selectOptions } from '@/lib/static/models';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/zustand/stores/authStore';
import { useFileStore } from '@/zustand/stores/fileStore';
import sign from 'jwt-encode';
import { FiX } from 'react-icons/fi';
import { useInView } from 'react-intersection-observer';
import { useSearchParams } from 'react-router-dom';
import HorizontalScrollContainer from '../HorizontalScroll/HorizontalScrollContainer';
import TooltipWrapper from '../Wrappers/TooltipWrapper';
import CustomTextArea from './CustomTextarea';
import SearchContent from './SearchContent';
import UploadFileCards from './UploadFileCards';

const HomeSearchBar = () => {
  // const { reset } = useAppEvents();
  // const { setResetPlayerState } = videoPlayerStore();
  const hiddenFileInput = useRef<HTMLInputElement>(null);
  const {
    selectedSearchSource,
    generateImage,
    setGenerateImage,
    selectedModel,
    setSelectedModel,
  } = useMainStore([
    'selectedSearchSource',
    'generateImage',
    'setGenerateImage',
    'selectedModel',
    'setSelectedModel',
  ]);

  const { user } = useAuthStore();

  const { fileList, setFileList } = useFileStore();

  const { handleSelectFile } = useUpload();

  const [searchParams, setSearchParams] = useSearchParams();

  // const [showLeft, setShowLeft] = useState(false);
  // const [showRight, setShowRight] = useState(false);

  const isFileSelected = fileList.length > 0;

  const handleClick = () => {
    if (hiddenFileInput && hiddenFileInput.current) {
      hiddenFileInput.current.click();
    }
  };

  const { ref: leftRef } = useInView({
    threshold: 0,
  });

  const { ref: rightRef } = useInView({
    threshold: 0,
  });

  // useEffect(() => {
  //   console.log(hiddenFileInput);
  // }, [hiddenFileInput]);

  const uploadVideo = () => {
    // setModalConfig({
    //   modalChildren: <UploadVideo canUploadVideos />,
    //   modalOpen: true,
    //   onClose: () => {
    //     setResetPlayerState();
    //     reset();
    //   },
    //   modalClass: 'w-full max-w-[550px]',
    // });
    // * This global state serves purpose: it allows for resetting the conversation, and processStatus slice within the 'zustand'...
    // * New Workflow: redirect automatically to transcoder without opening modal
    const signedToken = sign(
      { access_token: user.token },
      CONFIG.ACCESS_SECRET,
    );

    if (CONFIG.SALINA_TRANSCODER_URL) {
      window.location.href = `${CONFIG.SALINA_TRANSCODER_URL}?token=${signedToken}`;
    }
  };

  // const handleResetInput = (name?: string) => {
  //   if (hiddenFileInput && hiddenFileInput.current) {
  //     hiddenFileInput.current.value = '';
  //     const filter = fileList.filter((item) => item.name !== name);
  //     setFileList(filter);
  //   }
  // };

  const handleRemoveFile = (name: string) => {
    const filteredFiles = fileList.filter((f) => f.name !== name);
    setFileList([...filteredFiles]);
    if (hiddenFileInput && hiddenFileInput.current) {
      hiddenFileInput.current.value = '';
    }
  };

  return (
    <div className="w-full bg-nav-main rounded-md my-10 p-4">
      <CustomTextArea />

      <div className="flex flex-col relative">
        <HorizontalScrollContainer>
          <div ref={leftRef} />

          {fileList.length ? (
            <div className="flex items-center gap-2 mb-2 ">
              {fileList?.map((item: any) => {
                return (
                  <UploadFileCards
                    data={item}
                    handleResetInput={() => handleRemoveFile(item.name)}
                  />
                );
              })}
            </div>
          ) : null}

          <div ref={rightRef} />
        </HorizontalScrollContainer>
        <div className="flex items-center justify-start gap-2 mt-2 bg-red-500/0 h-[2rem]">
          <Select
            value={selectedModel}
            onValueChange={(value) => setSelectedModel(value)}
          >
            <HoverCard openDelay={1} closeDelay={1}>
              <HoverCardTrigger asChild>
                <SelectTrigger
                  id="select-model-home"
                  className="w-fit h-8 bg-card-main border-stroke-main focus:stroke-main text-text-paragraph"
                  disabled={!!generateImage}
                >
                  <SelectValue />
                </SelectTrigger>
              </HoverCardTrigger>
              <HoverCardContent className="w-fit py-1 px-2" align="center">
                <p>Select Model</p>
              </HoverCardContent>
            </HoverCard>

            <SelectContent className="">
              <SelectGroup className="group">
                <SelectLabel>Select Model</SelectLabel>
                {selectOptions.map((item) => {
                  return (
                    <SelectItem
                      id={`homeroute-model-${item.label}`}
                      value={item.value}
                      key={item.value}
                    >
                      <div className="flex items-center">
                        <span className="size-5 p-1 rounded-full bg-single-folder group-hover:bg-hover-card-main mr-4 flex items-center justify-center">
                          {item.icon}
                        </span>
                        <span className="mr-1">{item.label}</span>
                      </div>
                    </SelectItem>
                  );
                })}
              </SelectGroup>
            </SelectContent>
          </Select>

          <Popover>
            <TooltipWrapper side="bottom" content="Select Focus">
              <PopoverTrigger asChild>
                <Button
                  id="source-button-home"
                  icon={
                    selectedSearchSource ? (
                      <span>{selectedSearchSource.icon}</span>
                    ) : (
                      <SalinaBot className="h-4 w-4" />
                    )
                  }
                  size="sm"
                  variant="outline"
                  className="bg-card-main border-stroke-main focus:stroke-main text-text-paragraph rounded-md hover:bg-hover-main"
                  // onClick={() => setSearchPopoverOpen(!searchPopoverOpen)}
                  disabled={!!generateImage || fileList.length >= 3}
                >
                  {/* {selectedSearchSource
                    ? selectedSearchSource.title
                    : homeLang.searchBar.searchLabel} */}
                </Button>
              </PopoverTrigger>
            </TooltipWrapper>
            <PopoverContent className="p-4 w-auto" align="start">
              <SearchContent />
            </PopoverContent>
          </Popover>

          <DropdownMenu>
            <HoverCard openDelay={1} closeDelay={1}>
              <HoverCardTrigger asChild>
                <DropdownMenuTrigger className="ml-auto" asChild>
                  <Button
                    id="attachments-button-home"
                    variant="outline"
                    icon={<FiX className="rotate-45" size={16} />}
                    size="sm"
                    className="bg-card-main border-stroke-main focus:stroke-main text-text-paragraph hover:bg-hover-main hover:text-text-paragraph"
                    disabled={fileList.length >= 3 || !!generateImage}
                  >
                    {/* Media */}
                  </Button>
                </DropdownMenuTrigger>
              </HoverCardTrigger>
              <HoverCardContent className="w-fit py-1 px-2" align="center">
                <p>Select Attachments</p>
              </HoverCardContent>
            </HoverCard>
            <DropdownMenuContent align="start">
              <DropdownMenuGroup>
                <DropdownMenuItem
                  id="add-file-button-home"
                  onClick={handleClick}
                  disabled={fileList.length >= 3 || !!generateImage}
                  className="gap-2"
                >
                  {/* <Button
                    icon={}
                    variant="outline"
                    size="sm"
                    className="bg-white rounded-md"

                    // disabled={fileList.length >= 3}
                  > */}
                  <File width={20} height={20} color="#050505" />
                  {homeLang.searchBar.fileLabel}
                  {/* </Button> */}
                </DropdownMenuItem>
                <DropdownMenuItem
                  id="upload-video-button-home"
                  onClick={uploadVideo}
                  disabled={!!generateImage}
                  className="gap-2"
                >
                  {/* <Button
                    icon={}
                    variant="outline"
                    size="sm"
                    className="bg-white rounded-md"
                  > */}
                  <Playlist width={20} height={20} color="#050505" />
                  {homeLang.searchBar.videoLabel}
                  {/* </Button> */}
                </DropdownMenuItem>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu>
            <TooltipWrapper side="bottom" content="More Options">
              <DropdownMenuTrigger className="" asChild>
                <Button
                  id="open-menu-button-home"
                  variant="outline"
                  icon={
                    <ThreeVerticalDots className={cn('w-[1rem] rotate-90')} />
                  }
                  size="sm"
                  className="bg-card-main border-stroke-main focus:stroke-main text-text-paragraph hover:bg-hover-main hover:text-text-paragraph"
                >
                  {/* Media */}
                </Button>
              </DropdownMenuTrigger>
            </TooltipWrapper>

            <DropdownMenuContent align="start">
              <DropdownMenuGroup>
                <DropdownMenuItem
                  id="generate-image-div-home"
                  onClick={(e) => e.preventDefault()}
                  className="gap-2"
                >
                  <div className="gap-2 flex items-center">
                    <Switch
                      id="generate-image-toggle-button-home"
                      checked={generateImage}
                      onCheckedChange={(checked) => {
                        setGenerateImage(checked);

                        if (searchParams.has('mode') && !checked) {
                          searchParams.delete('mode');
                          setSearchParams(searchParams);
                        } else {
                          setSearchParams(
                            (prev) => {
                              prev.set('mode', 'image');
                              return prev;
                            },
                            { replace: true },
                          );
                        }
                      }}
                      disabled={isFileSelected}
                    />
                    <span className="text-sm font-medium">
                      {homeLang.searchBar.generateToggle}
                    </span>
                  </div>
                </DropdownMenuItem>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>

          <Input
            id="search-input-custom"
            type="file"
            multiple
            onChange={handleSelectFile}
            ref={hiddenFileInput}
            className="hidden"
            disabled={!!generateImage}
            max={3}
            accept="application/pdf, application/vnd.openxmlformats-officedocument.wordprocessingml.document, application/vnd.openxmlformats-officedocument.presentationml.presentation, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, text/plain"
          />
        </div>
      </div>
    </div>
  );
};

export default HomeSearchBar;
