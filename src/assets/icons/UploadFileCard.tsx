import { cn } from '@/lib/utils';

const LeftCard = ({
  cardBackgroundColor = '#FFFFFF',
  cardBorderColor = '#EDEDED',
  iconColor = '#333333',
  isDraggingFile = false,
}: {
  cardBackgroundColor?: string;
  cardBorderColor?: string;
  iconColor?: string;
  isDraggingFile?: boolean;
}) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className={cn(
        'translate-x-[2.8rem] duration-200 group-hover:-translate-y-[var(--hover-translate-y)] group-hover:translate-x-[var(--hover-translate-x)]',
        isDraggingFile &&
          '-translate-y-[var(--hover-translate-y)] translate-x-[var(--hover-translate-x)]',
      )}
      width="65"
      height="70"
      viewBox="0 0 65 70"
      fill="none"
    >
      <path
        d="M6.42958 15.6732L37.2659 2.90043C40.4101 1.59823 44.015 3.09203 45.3174 6.23624L61.9059 46.2843C63.2082 49.4285 61.7154 53.0338 58.5713 54.3363L27.735 67.1091C24.5907 68.4116 20.985 66.918 19.6826 63.7737L3.09414 23.7257C1.79173 20.5814 3.28526 16.9757 6.42958 15.6732Z"
        fill={cardBackgroundColor}
      />
      <path
        d="M6.42958 15.6732L37.2659 2.90043C40.4101 1.59823 44.015 3.09203 45.3174 6.23624L61.9059 46.2843C63.2082 49.4285 61.7154 53.0338 58.5713 54.3363L27.735 67.1091C24.5907 68.4116 20.985 66.918 19.6826 63.7737L3.09414 23.7257C1.79173 20.5814 3.28526 16.9757 6.42958 15.6732Z"
        stroke={cardBorderColor}
        strokeWidth="0.830939"
      />
      <path
        d="M21.3826 34.2207L39.8071 26.589"
        stroke={iconColor}
        strokeWidth="1.03857"
        strokeLinejoin="round"
      />
      <path
        d="M33.3217 23.2887L32.5293 29.6039"
        stroke={iconColor}
        strokeWidth="1.03857"
        strokeLinejoin="round"
      />
      <path
        d="M26.539 26.0987L25.7466 32.414"
        stroke={iconColor}
        strokeWidth="1.03857"
        strokeLinejoin="round"
      />
      <path
        d="M23.2879 38.8209C21.392 34.2437 20.4441 31.9552 21.2042 29.9744C21.9643 27.9937 24.1357 27.0943 28.4784 25.2955C32.821 23.4967 34.9924 22.5973 36.9306 23.4604C38.8686 24.3235 39.8165 26.6121 41.7125 31.1892C43.6083 35.7663 44.5563 38.0548 43.7962 40.0356C43.036 42.0163 40.8646 42.9157 36.522 44.7145C32.1793 46.5133 30.0079 47.4127 28.0699 46.5497C26.1318 45.6865 25.1838 43.3979 23.2879 38.8209Z"
        stroke={iconColor}
        strokeWidth="1.03857"
      />
      <path
        d="M36.5835 36.778C36.7019 37.4795 36.1952 38.2196 35.1817 39.7001C34.202 41.1311 33.7122 41.8467 33.0984 41.8949C32.8447 41.9147 32.5838 41.861 32.3407 41.7387C31.7527 41.4433 31.383 40.5507 30.6436 38.7657C29.9042 36.9807 29.5345 36.0881 29.7413 35.4633C29.8268 35.205 29.9733 34.9825 30.1668 34.8172C30.6348 34.4172 31.4871 34.5769 33.1918 34.896C34.9553 35.2263 35.837 35.3914 36.2492 35.971C36.4193 36.2103 36.5346 36.4885 36.5835 36.778Z"
        stroke={iconColor}
        strokeWidth="1.03857"
        strokeLinejoin="round"
      />
    </svg>
  );
};

const RightCard = ({
  cardBackgroundColor = '#FFFFFF',
  cardBorderColor = '#EDEDED',
  iconColor = '#333333',
  isDraggingFile = false,
}: {
  cardBackgroundColor?: string;
  cardBorderColor?: string;
  iconColor?: string;
  isDraggingFile?: boolean;
}) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className={cn(
        'translate-x-[-2.8rem] duration-200 group-hover:-translate-x-[var(--hover-translate-x)] group-hover:-translate-y-[var(--hover-translate-y)]',
        isDraggingFile &&
          '-translate-x-[var(--hover-translate-x)] -translate-y-[var(--hover-translate-y)]',
      )}
      width="65"
      height="71"
      viewBox="0 0 65 71"
      fill="none"
    >
      <path
        d="M27.735 3.70791L58.5713 16.4807C61.7154 17.7832 63.2082 21.3886 61.9058 24.5328L45.3174 64.5808C44.015 67.725 40.4101 69.2188 37.2658 67.9166L6.42952 55.1438C3.2852 53.8414 1.79166 50.2357 3.09408 47.0914L19.6825 7.04335C20.9849 3.89904 24.5907 2.4055 27.735 3.70791Z"
        fill={cardBackgroundColor}
      />
      <path
        d="M27.735 3.70791L58.5713 16.4807C61.7154 17.7832 63.2082 21.3886 61.9058 24.5328L45.3174 64.5808C44.015 67.725 40.4101 69.2188 37.2658 67.9166L6.42952 55.1438C3.2852 53.8414 1.79166 50.2357 3.09408 47.0914L19.6825 7.04335C20.9849 3.89904 24.5907 2.4055 27.735 3.70791Z"
        stroke={cardBorderColor}
        strokeWidth="0.830939"
      />
      <path
        d="M34.5944 43.0287L27.0079 39.8862"
        stroke={iconColor}
        strokeWidth="1.24641"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M36.3931 38.6964L33.1417 37.3496"
        stroke={iconColor}
        strokeWidth="1.24641"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M40.8145 41.7954C39.1215 45.8827 38.275 47.9264 36.4001 48.6372C34.525 49.3482 32.3536 48.4488 28.0109 46.65L27.1735 46.3031C23.6389 44.8391 21.8717 44.1071 21.0026 42.734C20.7536 42.3405 20.5631 41.9174 20.437 41.4774C19.9967 39.9418 20.6857 38.2784 22.0635 34.952L23.2063 32.1931C24.5365 28.9817 25.2016 27.376 26.2411 26.3041C27.9121 24.5807 30.3137 23.6702 32.8228 23.8086C34.3835 23.8947 36.0896 24.6014 39.5018 26.0147C41.4517 26.8224 42.4266 27.2262 43.0919 27.822C44.1617 28.78 44.7641 30.1182 44.743 31.4898C44.7299 32.3429 44.3498 33.2605 43.5897 35.0956L40.8145 41.7954Z"
        stroke={iconColor}
        strokeWidth="1.24641"
        strokeLinejoin="round"
      />
      <path
        d="M23.2879 31.9962C24.1143 30.001 26.4017 29.0535 28.3969 29.8799C29.1185 30.1788 29.9168 30.6576 30.6963 30.7602C31.3888 30.8514 32.0774 30.5662 32.5026 30.012C32.9811 29.3883 33.2072 28.4853 33.506 27.7637C34.3325 25.7685 36.6199 24.821 38.6151 25.6474"
        stroke={iconColor}
        strokeWidth="1.24641"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

const CardWithArrow = ({
  cardBackgroundColor = '#FFFFFF',
  cardBorderColor = '#EDEDED',
  arrowColor = '#333333',
}: {
  cardBackgroundColor?: string;
  cardBorderColor?: string;
  arrowColor?: string;
}) => {
  return (
    <svg
      width="57"
      className="z-10 translate-y-[1px]"
      height="68"
      viewBox="0 0 57 68"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M8.5 0.504883H48.5C52.6421 0.504883 56 3.86275 56 8.00488V60.0049C56 64.147 52.6421 67.5049 48.5 67.5049H8.5C4.35786 67.5049 1 64.147 1 60.0049V8.00488C1 3.86275 4.35786 0.504883 8.5 0.504883Z"
        fill={cardBackgroundColor}
      />
      <path
        d="M8.5 0.504883H48.5C52.6421 0.504883 56 3.86275 56 8.00488V60.0049C56 64.147 52.6421 67.5049 48.5 67.5049H8.5C4.35786 67.5049 1 64.147 1 60.0049V8.00488C1 3.86275 4.35786 0.504883 8.5 0.504883Z"
        stroke={cardBorderColor}
      />
      <path
        d="M28.4998 44.0039C34.0226 44.0039 38.4998 39.5268 38.4998 34.0039C38.4998 28.4811 34.0226 24.0039 28.4998 24.0039C22.9769 24.0039 18.4998 28.4811 18.4998 34.0039C18.4998 39.5268 22.9769 44.0039 28.4998 44.0039Z"
        stroke={arrowColor}
        strokeWidth="1.5"
      />
      <path
        d="M28.4998 30.0039V38.0039M28.4998 30.0039C27.7996 30.0039 26.4913 31.9982 25.9998 32.5039M28.4998 30.0039C29.2 30.0039 30.5083 31.9982 30.9998 32.5039"
        stroke={arrowColor}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

const UploadFileCard = ({
  parentClassName,
  cardBackgroundColor,
  cardBorderColor,
  iconColor,
  isDraggingFile,
}: {
  parentClassName?: string;
  cardBackgroundColor?: string;
  cardBorderColor?: string;
  iconColor?: string;
  isDraggingFile?: boolean;
}) => {
  return (
    <div className={cn('flex gap-0', parentClassName)}>
      <LeftCard
        cardBorderColor={cardBorderColor}
        cardBackgroundColor={cardBackgroundColor}
        iconColor={iconColor}
        isDraggingFile={isDraggingFile}
      />
      <CardWithArrow
        cardBackgroundColor={cardBackgroundColor}
        cardBorderColor={cardBorderColor}
        arrowColor={iconColor}
      />
      <RightCard
        cardBorderColor={cardBorderColor}
        cardBackgroundColor={cardBackgroundColor}
        iconColor={iconColor}
        isDraggingFile={isDraggingFile}
      />
    </div>
  );
};

export default UploadFileCard;
