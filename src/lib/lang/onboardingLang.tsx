/* eslint-disable import/no-cycle */

import {
  AddWithCircle,
  Like,
  Rocket,
  PartyPopper,
  MovieCamera,
  BarChart,
} from '@/assets/icons';
import Crayon from '@/assets/icons/Crayon';
import Document from '@/assets/icons/Document';
import Headphones from '@/assets/icons/Headphones';
import Notepad from '@/assets/icons/Notepad';
import OnboardingEducation from '@/assets/icons/OnboardingEducation';
import OnboardingForWork from '@/assets/icons/OnboardingForWork';
import OnboardingPersonal from '@/assets/icons/OnboardingPersonal';
import PaperPencil from '@/assets/icons/PaperPencil';
import { FirstPage } from '@/components/customs/Onboarding';

export const ONBOARDING = {
  FirstPage: {
    Heading: 'Welcome to Salina!',
    SubHeading:
      "Hi, I'm Salina! Here to help with video transcription and translation.",
    SubHeading2: 'How do you want to use Salina?',
    SubHeading3:
      "Choose the option that best fits your needs, and we'll customize your Salina experience accordingly.",

    Options: [
      {
        Title: 'For Work',
        Description: 'Reuse old content to save time and reach more people',
        Icon: <OnboardingForWork />,
        Id: 'professional',
      },
      {
        Title: 'Personal',
        Description: 'Save ideas and turn inspirations into action',
        Icon: <OnboardingPersonal />,
        Id: 'personal',
      },
      {
        Title: 'Education',
        Description: 'Analyze media, extract key points for better learning',
        Icon: <OnboardingEducation />,
        Id: 'education',
      },
    ],
  },

  SecondPage: {
    Heading: "Let's get to know you better",

    SubHeading:
      "To provide you with the best possible experience, we'd love to learn a bit more about you:",

    CompanyName: 'Company Name (Optional)',
    OptionalInfo: "If you're not using Salina for work, feel free to skip this",
    whatIsYourRole: "What's your role?",
    WhatKindOfWork: 'What kind of work do you do?',
    BottomText:
      "Your answers help us tailor Salina to your specific needs. Let's create something amazing together!",
  },

  ThirdPage: {
    Heading: 'What type of content do you typically work with?',

    SubHeading:
      'Based on your selection we’ll customize your Salina workspace with the most relevant features, templates, and tools. (Choose any that apply)',

    BodyText: 'What interests you these days? (Choose any that apply)',

    Options: [
      {
        Title: 'Academic Papers',
        Id: 'academicPapers',
        checked: false,
        Icon: <PaperPencil className="size-4" />,
      },
      {
        Title: 'Educational Content',
        Id: 'educationalContent',
        checked: false,
        Icon: <PaperPencil className="size-4" />,
      },
      {
        Title: 'Technical Documents',
        Id: 'technicalDocuments',
        checked: false,
        Icon: <Document className="size-4" />,
      },
      {
        Title: 'Podcasts and Interviews',
        Id: 'podcastsAndInterviews',
        checked: false,
        Icon: <Headphones className="size-4" />,
      },
      {
        Title: 'Marketing Videos',
        Id: 'marketingVideos',
        checked: false,
        Icon: <MovieCamera className="size-4" />,
      },
      {
        Title: 'Spreadsheets',
        Id: 'spreadsheets',
        checked: false,
        Icon: <BarChart className="size-4" />,
      },
      {
        Title: 'Designs',
        Id: 'designs',
        checked: false,
        Icon: <Crayon className="size-4" />,
      },
      {
        Title: 'Other',
        Id: 'other',
        checked: false,
        Icon: <Notepad className="size-4" />,
      },
    ],
  },

  FourthPage: {
    Heading: 'Add agents to your list.',

    SubHeading: 'Customize your experience by selecting your favorite agents.',

    BodyText:
      'Select agents that you want to add to your list (Choose all that apply)',

    Options: [
      {
        Title: 'Write-Concisely',
        Id: 'writeConcisely',
        Description:
          'General-purpose assistant bot with strengths in programming',
        avatarIcon: <AddWithCircle width="3rem" height="3rem" />,
        addIcon: <AddWithCircle width="2rem" height="2rem" />,
        rocketIcon: <Rocket width="1.5rem" />,
        LikeIcon: <Like className="w-[1.5rem]" />,
        checked: false,
      },
      {
        Title: 'EnglishEditor',
        Id: 'englishEditor',
        Description:
          'Introducing a new language processing bot that is designed to elevate your writing to the next level!',
        avatarIcon: <AddWithCircle width="3rem" height="3rem" />,
        addIcon: <AddWithCircle width="2rem" height="2rem" />,
        rocketIcon: <Rocket className="w-full" />,
        LikeIcon: <Like className="w-full" />,
        checked: false,
      },
      {
        Title: 'StudyingBotGPT',
        Id: 'studyingBotGPT',
        Description: 'This bot is used for your studying',
        avatarIcon: <AddWithCircle width="3rem" height="3rem" />,
        addIcon: <AddWithCircle width="2rem" height="2rem" />,
        rocketIcon: <Rocket width="1.5rem" />,
        LikeIcon: <Like className="w-[1.5rem]" />,
        checked: false,
      },
      {
        Title: 'Write-Concisely',
        Id: 'writeConcisely',
        Description:
          'General-purpose assistant bot with strengths in programming',
        avatarIcon: <AddWithCircle width="3rem" height="3rem" />,
        addIcon: <AddWithCircle width="2rem" height="2rem" />,
        rocketIcon: <Rocket width="1.5rem" />,
        LikeIcon: <Like className="w-[1.5rem]" />,
        checked: false,
      },
    ],
  },

  FifthPage: {
    Heading: 'How did you hear about us?',

    SubHeading: 'Let us know what brought you here',
  },

  SixthPage: {
    Heading: 'Let’s take a quick tour',

    SubHeading:
      'Let me guide you through our workspace so you know exactly where to start, ask for help, or schedule a personal onboarding session with me.',

    BodyText: {
      0: 'Salina is now tailored to match your preferences. You now have the ability to create your own custom agents and initiate conversations with them.',
      1: 'You can access all of our video walkthrough in the help center.',
    },

    Icon: <PartyPopper className="w-[6rem]" />,

    ButtonText: 'Skip for now',
  },

  PAGES: [
    { page: <FirstPage />, id: 0 },
    // { page: <SecondPage />, id: 1 },
    // { page: <ThirdPage />, id: 2 },
    // { page: <FourthPage />, id: 3 },
    // { page: <FifthPage />, id: 3 },
    // { page: <SixthPage />, id: 4 },
  ],
};
