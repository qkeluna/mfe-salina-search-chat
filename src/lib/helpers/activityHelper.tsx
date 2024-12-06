/* eslint-disable react/no-array-index-key */
import { GlobalSearch } from '@/assets/icons/GlobalSearch';
import { AiIdea } from '@/assets/icons/AiIdea';
import { CheckCircledIcon } from '@radix-ui/react-icons';
import ActivityTrackerItem from '@/components/customs/Sidebar/ActivitySidebar/ActivityTrackerItem';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ActivityItem } from '../typings/IBebotChatHistory';
import { containsKeywords } from './boolHelpers';
import { processDoneKeywords, processGeneratingKeywords } from '../constants';
import { getInitials } from './getInitials';
import { getFqdn, getImageUrl } from './getFqdn';

interface RenderValueResult {
  elements?: JSX.Element[];
  text?: string;
}

/**
 * Returns the icon for the current activity based on the activity string and previous activities.
 * @param {string | undefined} activity - The current activity string.
 * @param {Array<{ activity: string; status: string; steps: any[]> | ActivityItem[]} | undefined} prev - The previous activities.
 * @param {number | undefined} index - The index of the current activity.
 * @returns {JSX.Element | undefined} The corresponding icon element or undefined.
 */
export const getActivityIcon = (
  activity: string | undefined,
  prev:
    | Array<{ activity: string; status: string; steps: any[] }>
    | ActivityItem[],
  index?: number,
) => {
  if (!activity) return undefined;

  if (!prev || prev.length === 0 || index === 0) {
    return <GlobalSearch className="-ml-[2px]" />;
  }

  if (containsKeywords(activity, processGeneratingKeywords)) {
    return <AiIdea className="-ml-[2px]" />;
  }

  if (containsKeywords(activity, processDoneKeywords)) {
    return (
      <CheckCircledIcon
        className="-ml-[5px]"
        color="#32D291"
        height={26}
        width={26}
      />
    );
  }

  return undefined;
};

/**
 * Renders an avatar component with a favicon image and initials fallback.
 * Generates the favicon URL based on the provided domain and displays it.
 *
 * @param {string} url - The URL of the website to fetch the favicon from.
 * @param {string} website_name - The name of the website used for the initials fallback.
 * @param {string} access_token - The access token for the favicon URL.
 * @returns {JSX.Element} The avatar component with the favicon and initials.
 */
export const renderAvatar = (
  url: string,
  website_name: string,
  access_token: string,
) => {
  const baseUrl = `https://t2.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=http://${getFqdn(url)}&size=128`;

  return (
    <Avatar
      key={`scrape-links-${website_name}-${url}`}
      className="h-4 w-4 !border-0"
    >
      <AvatarImage asChild src={getImageUrl(baseUrl, access_token)}>
        <img
          src={getImageUrl(baseUrl, access_token)}
          alt={`${website_name} favicon`}
        />
      </AvatarImage>
      <AvatarFallback className="flex items-center justify-center w-full bg-white border">
        {getInitials(website_name || '')}
      </AvatarFallback>
    </Avatar>
  );
};

/**
 * Renders values of different data types for a given data object.
 * @param {any} value - The value to render.
 * @param {string | undefined} key - The key associated with the value.
 * @returns {RenderValueResult} An object containing rendered elements or text.
 */
export const renderValue = (value: any, key?: string): RenderValueResult => {
  // handle sub_questions key
  if (key === 'sub_questions' && Array.isArray(value)) {
    return {
      elements: value.map((question, index) => (
        <ActivityTrackerItem
          key={`sub-question-${index}`}
          query={{
            queryText: question,
            index,
          }}
        />
      )),
    };
  }

  // handle related_terms key
  if (key === 'related_terms' && typeof value === 'object' && value !== null) {
    const termsGroup = Object.entries(value);

    if (termsGroup.length === 0) return { text: '' };

    return {
      elements: termsGroup.map(([groupKey, terms], index) => (
        <ActivityTrackerItem
          key={`related-terms-${groupKey}-${index}`}
          query={{
            queryText: Array.isArray(terms) ? terms.join(', ') : '',
            index,
          }}
        />
      )),
    };
  }

  // handle standard cases
  if (
    typeof value === 'string' ||
    typeof value === 'number' ||
    typeof value === 'boolean'
  ) {
    return {
      text: String(value),
    };
  }

  // handle array cases
  if (Array.isArray(value)) {
    return {
      text: value
        .map((item) => renderValue(item).text)
        .filter(Boolean)
        .join(', '),
    };
  }

  // handle object cases
  if (typeof value === 'object' && value !== null) {
    return {
      text: Object.entries(value)
        .map(([k, v]) => `${k}: ${renderValue(v).text}`)
        .join(', '),
    };
  }

  return { text: '' };
};

/**
 * Checks if the new entry is a duplicate by comparing its title with the previous items in the timeline.
 * @param {ActivityItem} item - The existing activity item.
 * @param {ActivityItem} newEntry - The new activity item to compare.
 * @returns {boolean} True if the titles match, otherwise false.
 */
export const isDuplicate = (item: ActivityItem, newEntry: ActivityItem) => {
  if (!item?.title?.trim() || !newEntry?.title?.trim()) return false;

  return item.title === newEntry.title;
};
