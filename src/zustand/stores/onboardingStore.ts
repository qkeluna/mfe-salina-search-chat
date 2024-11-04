import { create } from 'zustand';
// import { persist } from 'zustand/middleware';

type OnboardingProps = {
  firstName: string;
  userType: string;
  companyName?: string;
  role?: string;
  work?: string;
  interests?: string[];
  agents?: string[];
  platforms?: string[];
};

type RoleProps = {
  Title: string;
  Id: string;
  value: string;
};

type WorkProps = {
  Title: string;
  Id: string;
  value: string;
};

type PlatformProps = {
  Title: string;
  Id: string;
  value: string;
};

type OnboardingStoreProps = {
  languageDropdownOpen: boolean;
  setLanguageDropdownOpen: (response: boolean) => void;
  stepIndex: number;
  setStepIndex: (index: number | ((prevIndex: number) => number)) => void;
  activeNavLink: string | null;
  setActiveNavLink: (navLink: string | null) => void;

  onBoardingValues: OnboardingProps;
  setOnboardingValues: (response: Partial<OnboardingProps>) => void;

  clearOnboardingValues: () => void;

  roles: RoleProps[];
  setRoles: (response: RoleProps) => void;
  work: WorkProps[];
  setWork: (response: WorkProps) => void;

  platforms: PlatformProps[];
  setPlatforms: (response: PlatformProps) => void;
};

const initialPlatformsValue = [
  {
    Title: 'LinkedIn',
    Id: 'linkedin',
    value: 'linkedin',
  },
  { Title: 'Twitter', Id: 'twitter', value: 'twitter' },
  { Title: 'Reddit', Id: 'reddit', value: 'reddit' },
  {
    Title: 'Google Search',
    Id: 'googleSearch',
    value: 'googleSearch',
  },
  {
    Title: 'Recommended by a Friend',
    Id: 'recommendedByAFriend',
    value: 'recommendedByAFriend',
  },
  {
    Title: 'Advertisement',
    Id: 'advertisement',
    value: 'advertisement',
  },
  {
    Title: 'Other',
    Id: 'other',
    value: 'other',
  },
];

const initialRoleValues = [
  {
    Title: 'Individual Contributor',
    Id: 'individualContributor',
    value: 'individualContributor',
  },
  { Title: 'Team Lead', Id: 'teamLead', value: 'teamLead' },
  { Title: 'Manager', Id: 'manager', value: 'manager' },
  {
    Title: 'Executive',
    Id: 'executive',
    value: 'executive',
  },
  { Title: 'Founder/CEO', Id: 'founder/ceo', value: 'founder/ceo' },
];

const initialWorkValues = [
  {
    Title: 'Marketing',
    Id: 'marketing',
    value: 'marketing',
  },
  {
    Title: 'Design',
    Id: 'design',
    value: 'design',
  },
  {
    Title: 'Engineering / Development',
    Id: 'engineering/development',
    value: 'engineering/development',
  },
  {
    Title: ' Product Management',
    Id: 'product management',
    value: 'product management',
  },
  {
    Title: 'Operations',
    Id: 'operations',
    value: 'operations',
  },
  {
    Title: 'Strategy / Consulting',
    Id: 'strategy/consulting',
    value: 'strategy/consulting',
  },
];

const initialValue = {
  firstName: '',
  userType: `personal`,
  companyName: '',
  role: 'user',
  work: 'other',
  interests: [],
  agents: [],
  platforms: [],
};

export const useOnboardingStore = create<OnboardingStoreProps>()(
  (set) => ({
    languageDropdownOpen: false,
    setLanguageDropdownOpen: (response: boolean) =>
      set({ languageDropdownOpen: response }),
    stepIndex: 0,
    setStepIndex: (response: number | ((prevIndex: number) => number)) =>
      set((state) => ({
        stepIndex:
          typeof response === 'function' ? response(state.stepIndex) : response,
      })),
    activeNavLink: null,
    setActiveNavLink: (navLink) => set({ activeNavLink: navLink }),

    onBoardingValues: initialValue,
    setOnboardingValues: (response: Partial<OnboardingProps>) =>
      set((state) => ({
        ...state,
        onBoardingValues: { ...state.onBoardingValues, ...response },
      })),

    roles: initialRoleValues,
    setRoles: (rolesValue: RoleProps) =>
      set((state) => ({ roles: [...state.roles, rolesValue] })),
    work: initialWorkValues,
    setWork: (workValue: WorkProps) =>
      set((state) => ({ work: [...state.work, workValue] })),

    platforms: initialPlatformsValue,
    setPlatforms: (platformValue: PlatformProps) =>
      set((state) => ({ platforms: [...state.platforms, platformValue] })),

    clearOnboardingValues: () =>
      set({
        onBoardingValues: initialValue,
        roles: initialRoleValues,
        work: initialWorkValues,
        platforms: initialPlatformsValue,
      }),
  })
  // {
  //   name: 'salina_onboarding',
  // },
);
