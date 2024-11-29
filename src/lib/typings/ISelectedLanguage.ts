// export interface SelectedLanguage {
//   label: string;
//   value: string;
//   index?: number;
// }

export type LanguageProps = {
  label: string;
  value: string;
};

export type SelectedLanguage = {
  index?: number;
} & LanguageProps;
