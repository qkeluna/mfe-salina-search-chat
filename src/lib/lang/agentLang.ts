export const SORT_LIKES = [
  { label: 'Popular', value: 'top_all_time' },
  { label: 'New', value: 'rising' },
  { label: 'Hot', value: 'hot_agents' },
];

export const SORT_ITEMS = [
  {
    label: 'Most Missions',
    value: 'top_mission',
  },
  {
    label: 'Most liked',
    value: 'top',
  },
  {
    label: 'Newest',
    value: 'newest',
  },
  {
    label: 'Hot',
    value: 'hot_agents',
  },
];

export const TOP_SORT_ITEM = [
  {
    label: 'Today',
    value: 'top_today',
  },
  {
    label: 'This Week',
    value: 'top_this_week',
  },
  {
    label: 'This Month',
    value: 'top_this_month',
  },
  {
    label: 'This Year',
    value: 'top_this_year',
  },
  {
    label: 'All Time',
    value: 'top_all_time',
  },
];

export const myAgentsLang = {
  heading: 'My Agents',
  createHeading: 'Create New Agent',
  createSubHeading: 'Select  the agent type you want to create.',
  instructTitle: 'Instruct Agent',
  instructDesc: 'Make a prompt-based widget that inputs and outputs text.',
  chatBotTitle: 'Chat Bot',
  chatBotDesc:
    'Create a bot that answers questions in a conversational format. Perfect for events, businesses, or creative characters.',
  createChatbotTitle: 'Chatbot Builder',
  createInstructbotTitle: 'Instructbot Builder',
};

export const createAgentsLang = {
  role: 'A "Role" is the function performed by the agent. It\'s like defining the job description of the agent.',
  prompt:
    'A "Prompt" is an instruction provided by the user to the agent. Think of it as a cue that directs the bot on how to perform its role.',
  reference:
    'By adding "Reference File/s" or documents, users can help enrich the agent\'s knowledge base of any specific topic. Once a document has been uploaded, the agent will extract and process relevant data to improve its responses to the prompts.',
  userInput:
    'The "User Input" is a field that you can fill out with the information you want your bot to process. If you will be performing a repetitive task, with the same key information, you can use the "User Input" feature.',
  subHeading:
    'This form creates professional cover letters in seconds! \u000A Just answer three simple questions.',
  clonable:
    'The clonable feature lets users duplicate an agent so they can use it and make changes to fit their needs.',
  reference_link:
    'By adding a "Reference Link", users can help tailor the agent\'s knowledge base to the content of the uploaded link. Once a link has been uploaded, the agent will extract and process relevant data to improve its responses to the prompts.',
};
