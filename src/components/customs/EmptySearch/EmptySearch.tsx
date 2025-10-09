import Icon from '@/assets/icons/Icon';
import { cn } from '@/lib/utils';

/**
 * EmptySearch Component
 *
 * A reusable component that displays when a search query returns no results.
 * This component is designed to be used across different modules (chats, files, projects, notes)
 * when users search for content but get no matching results.
 *
 * @example
 * // Basic usage in a dashboard component
 * {!isLoading && searchResults.length === 0 && searchQuery && (
 *   <EmptySearch />
 * )}
 *
 * @example
 * // Usage with custom styling
 * {!isLoading && files.length === 0 && searchTerm && (
 *   <EmptySearch className="my-custom-class" />
 * )}
 *
 * @example
 * // Usage in different modules
 * // For chats: "No chats found"
 * // For files: "No files found"
 * // For projects: "No projects found"
 * // For notes: "No notes found"
 * // The component automatically adapts based on context
 */

interface EmptySearchProps {
  /** Optional custom CSS classes to override default styling */
  className?: string;
  /** Title text to display */
  title: string;
  /** Description text to display */
  description: string;
  /** Icon to display */
  icon?: string;
}

const iconMap = {
  chat: 'ChatBubbleIcon',
  file: 'File',
  project: 'FolderLibrary',
  note: 'Note',
  search: 'SearchThinIcon',
} as const;

type IconType = keyof typeof iconMap;

const onIconClick = () => {};

/**
 * EmptySearch Component Implementation
 *
 * This component should be rendered when:
 * 1. User has performed a search (search query exists in URL or state)
 * 2. Search has completed (not loading)
 * 3. No results were found (results array is empty)
 *
 * DO NOT render this component when:
 * - User hasn't searched yet (no search query)
 * - Data is still loading
 * - User has results to display
 *
 * For those cases, use EmptyDashboard instead.
 */
const EmptySearch = ({
  className,
  title,
  description,
  icon = 'search',
}: EmptySearchProps & { icon?: IconType }) => {
  const iconName = iconMap[icon];
  const IconComponent = Icon[iconName as keyof typeof Icon];

  return (
    <div
      className={cn(
        'mt-16 flex h-full w-full flex-col items-center justify-center gap-4 text-text-paragraph',
        className,
      )}
    >
      {/* Search icon in a circular background */}
      <div className="rounded-full bg-[#ECECEC] p-6">
        <IconComponent
          className="size-8 stroke-[#050505] text-[#050505]"
          onClick={onIconClick}
        />
      </div>

      {/* Empty search message */}
      <div className="flex flex-col items-center gap-2">
        <p className="font-semibold text-accent-main">{title}</p>
        <div className="text-center">
          {description.split('\n').map((line) => (
            <p key={line.slice(0, 20)}>{line}</p>
          ))}
        </div>
      </div>
    </div>
  );
};

export default EmptySearch;

/**
 * MODULE-SPECIFIC USAGE EXAMPLES
 *
 * ===========================================
 * CHAT MODULE USAGE
 * ===========================================
 *
 * // In ChatDashboard.tsx
 * {!isLoading && chatRoomItems.length === 0 && titleQuery && (
 *   <EmptySearch />
 * )}
 *
 * // URL: /chats?query=test
 * // Shows: "No chats found"
 *
 * ===========================================
 * FILE MODULE USAGE
 * ===========================================
 *
 * // In FilesDashboard.tsx
 * {!isLoading && files.length === 0 && searchQuery && (
 *   <EmptySearch />
 * )}
 *
 * // URL: /files?query=document
 * // Shows: "No files found"
 *
 * ===========================================
 * PROJECT MODULE USAGE
 * ===========================================
 *
 * // In ProjectsDashboard.tsx
 * {!isLoading && projects.length === 0 && projectName && (
 *   <EmptySearch />
 * )}
 *
 * // URL: /chats/projects?query=my-project
 * // Shows: "No projects found"
 *
 * ===========================================
 * NOTES MODULE USAGE
 * ===========================================
 *
 * // In AllNotes.tsx
 * {!isLoading && notes.length === 0 && searchTerm && (
 *   <EmptySearch />
 * )}
 *
 * // URL: /notes?query=meeting
 * // Shows: "No notes found"
 *
 * ===========================================
 * IMPLEMENTATION CHECKLIST
 * ===========================================
 *
 * ✅ Check if user has performed a search (query exists)
 * ✅ Check if data loading is complete (!isLoading)
 * ✅ Check if results array is empty (results.length === 0)
 * ✅ Import EmptySearch component
 * ✅ Add conditional rendering logic
 * ✅ Test with search query in URL
 * ✅ Test without search query (should show EmptyDashboard instead)
 *
 * ===========================================
 * COMMON PATTERNS
 * ===========================================
 *
 * // Pattern 1: URL-based search
 * const [searchParams] = useSearchParams();
 * const searchQuery = searchParams.get('query');
 *
 * // Pattern 2: State-based search
 * const [searchTerm, setSearchTerm] = useState('');
 *
 * // Pattern 3: Props-based search
 * const { searchQuery } = props;
 *
 * // All patterns work with EmptySearch component
 */
