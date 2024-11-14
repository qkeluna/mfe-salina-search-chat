/* eslint-disable react/no-array-index-key */
/* eslint-disable no-nested-ternary */
import { Input, Label } from '@/components/ui';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio';
// import {
//   Select,
//   SelectContent,
//   SelectItem,
//   SelectTrigger,
//   SelectValue,
// } from '@/components/ui/select';
// import Wrench2 from '@/assets/icons/Wrench2';
import { useEffect, useRef } from 'react';
import { Textarea } from '@/components/ui/textarea';
import useInstructBotStore from '@/zustand/stores/instructBotStore';
import { useSearchParams } from 'react-router-dom';

import { cn } from '@/lib/utils';
import { Flex } from '../../Wrappers';
import FileUploadInput from '../FileUpload/FileUploadInput';

type ObjectiveInputsProps = {
  objectiveInput: any[];
  isEmbed?: boolean;
};

const InstructBotObjectives = ({
  objectiveInput,
  isEmbed,
}: ObjectiveInputsProps) => {
  const [searchParams] = useSearchParams();

  const formFieldStyle = searchParams.get('formFieldStyle');
  const formFieldThickness = searchParams.get('formFieldThickness');
  const fieldBorderColor = searchParams.get('fieldBorderColor');
  const {
    inputValues,
    setInputValues,
    prompts,
    setPrompts,
    // selectedTools,
    // setSelectedTools,
    setSelectedOption,
    clearPrompts,
  } = useInstructBotStore();

  //   const [prompts, setPrompts] = useState<any[]>();
  //   const [inputValues, setInputValues] = useState<string[]>([]);
  //   const [selectOpt, setSelectOpt] = useState('');
  //   const [selectedTools, setSelectedTools] = useState<Array<string | null>>([]);

  //   const promptVariables = prompts?.map((prompt) => {
  //     const { value, tool } = prompt;
  //     return {
  //       [prompt.key]: {
  //         value,
  //         tool,
  //       },
  //     };
  //   });

  //   const keys = prompts?.map((prompt) => {
  //     const { key } = prompt;
  //     return `{{${key}}}`;
  //   });

  //   console.log(keys.join(' '));

  const textareaRefs = useRef<any[]>([]);

  const autoResizeTextarea = (index: number) => {
    if (textareaRefs.current[index]) {
      const textarea = textareaRefs.current[index];
      textarea.style.height = '';
      textarea.style.height = `${textarea.scrollHeight}px`;
    }
  };

  useEffect(() => {
    objectiveInput.forEach((_, index) => autoResizeTextarea(index));
  }, [objectiveInput]);

  useEffect(() => {
    // set prompts and clear prompts whenever inputs change
    setPrompts(objectiveInput);
    clearPrompts();
  }, []);

  return (
    <Flex className={`flex-col gap-4 pb-1 relative `}>
      {objectiveInput?.map((input: any, index) => {
        return (
          <div
            key={`${input.key}${index}`}
            className="flex flex-col gap-1  w-full"
          >
            <div className="flex justify-between w-full gap-1">
              <Label
                htmlFor="prompt"
                className="w-full flex items-center pb-1 text-text-paragraph"
              >
                {input.key}
              </Label>
              {/* <div className="flex items-end w-fit justify-end">
                <Select
                  onValueChange={(value) => {
                    const newSelectedTools = [...selectedTools];
                    newSelectedTools[index] = value;
                    setSelectedTools(newSelectedTools);

                    const updatedSelectedTools = newSelectedTools.map(
                      (tool, i) => (i === index ? tool : null),
                    );
                    setSelectedTools(updatedSelectedTools);

                    const modifiedPrompts = prompts.map((obj, idx) => {
                      if (idx === index) {
                        return { ...obj, tool: value };
                      }
                      return { ...obj, tool: null };
                    });

                    setPrompts(modifiedPrompts);
                  }}
                >
                  <SelectTrigger className="w-auto min-w-[96px] border-none  h-5 p-0 shadow-none focus:ring-transparent">
                    <Wrench2 className="w-4 h-4 mr-1" />
                    <SelectValue placeholder={selectedTools[index] || 'Search'}>
                      {selectedTools[index]
                        ? selectedTools[index] === 'any'
                          ? 'Web'
                          : (selectedTools[index]?.charAt(0)?.toUpperCase() ??
                              '') + (selectedTools[index]?.slice(1) ?? '')
                        : 'Search'}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="any">Web</SelectItem>
                    <SelectItem value="reddit">Reddit</SelectItem>
                    <SelectItem value="tiktok">Tiktok</SelectItem>
                    <SelectItem value="youtube">Youtube</SelectItem>
                    <SelectItem value="arxiv">Arxiv</SelectItem>
                  </SelectContent>
                </Select>
              </div> */}
            </div>

            {input.mode === 'shortAnswer' && (
              <div>
                <Textarea
                  // eslint-disable-next-line no-return-assign
                  ref={(el) => (textareaRefs.current[index] = el)}
                  id={`instruct-bot-prompts-${index}`}
                  onChange={(e) => {
                    const { value } = e.target;

                    const modifiedPrompts = prompts.map((obj, idx) => {
                      if (idx === index) {
                        return { ...obj, value: e.target.value };
                      }
                      return obj;
                    });

                    setPrompts(modifiedPrompts);

                    // setPrompts((prev) => {
                    //   const modifiedPrompts = prev?.map((obj, idx) => {
                    //     if (idx === index) {
                    //       return { ...obj, value: e.target.value };
                    //     }
                    //     return obj;
                    //   });
                    //   return modifiedPrompts;
                    // });

                    const updatedValues = [...inputValues];
                    updatedValues[index] = value;
                    setInputValues(updatedValues);

                    autoResizeTextarea(index);
                    // setInputValues((prevValues) => {
                    //   const updatedValues = [...prevValues];
                    //   updatedValues[index] = value;
                    //   return updatedValues;
                    // });
                  }}
                  placeholder="Enter input"
                  className={cn(
                    'min-h-0 h-10 pr-10 resize-none overflow-y-hidden bg-background-main border-stroke-card text-text-paragraph',
                    isEmbed && 'focus-visible:ring-0',
                  )}
                  // isAgent
                  inputs={inputValues[index]?.length || 0}
                  style={{
                    ...(formFieldStyle === 'line' && {
                      borderBottom: `${
                        formFieldThickness === 'px' ? '1px' : formFieldThickness
                      } solid ${fieldBorderColor!}`,
                      borderRight: '0px',
                      borderLeft: '0px',
                      borderTop: '0px',
                      borderRadius: '0px',
                    }),

                    ...(formFieldStyle === 'boxOutline' && {
                      border: `${
                        formFieldThickness === 'px' ? '1px' : formFieldThickness
                      } solid ${fieldBorderColor!}`,
                    }),
                  }}
                />
              </div>
            )}
            {input.mode === 'longAnswer' && (
              <div>
                <Textarea
                  // eslint-disable-next-line no-return-assign
                  ref={(el) => (textareaRefs.current[index] = el)}
                  id={`instruct-bot-prompts-${index}`}
                  onChange={(e) => {
                    const { value } = e.target;

                    const modifiedPrompts = prompts.map((obj, idx) => {
                      if (idx === index) {
                        return { ...obj, value: e.target.value };
                      }
                      return obj;
                    });

                    setPrompts(modifiedPrompts);

                    // setPrompts((prev) => {
                    //   const modifiedPrompts = prev?.map((obj, idx) => {
                    //     if (idx === index) {
                    //       return { ...obj, value: e.target.value };
                    //     }
                    //     return obj;
                    //   });
                    //   return modifiedPrompts;
                    // });

                    const updatedValues = [...inputValues];
                    updatedValues[index] = value;
                    setInputValues(updatedValues);

                    autoResizeTextarea(index);
                    // setInputValues((prevValues) => {
                    //   const updatedValues = [...prevValues];
                    //   updatedValues[index] = value;
                    //   return updatedValues;
                    // });
                  }}
                  placeholder="Enter input"
                  className={cn(
                    'min-h-0 h-10 pr-10 resize-none overflow-y-hidden bg-background-main border-stroke-card text-text-paragraph',
                    isEmbed && 'focus-visible:ring-0',
                  )}
                  // isAgent
                  inputs={inputValues[index]?.length || 0}
                  style={{
                    ...(formFieldStyle === 'line' && {
                      borderBottom: `${
                        formFieldThickness === 'px' ? '1px' : formFieldThickness
                      } solid ${fieldBorderColor!}`,
                      borderRight: '0px',
                      borderLeft: '0px',
                      borderTop: '0px',
                      borderRadius: '0px',
                    }),

                    ...(formFieldStyle === 'boxOutline' && {
                      border: `${
                        formFieldThickness === 'px' ? '1px' : formFieldThickness
                      } solid ${fieldBorderColor!}`,
                    }),
                  }}
                />
              </div>
            )}

            {input.mode === 'multipleChoice' && (
              <RadioGroup
                onValueChange={(value) => {
                  setSelectedOption(value);
                  //   setSelectOpt(value);
                  const updatedValues = [...inputValues];
                  updatedValues[index] = value;
                  setInputValues(updatedValues);

                  //   setInputValues((prevValues) => {
                  //     const updatedValues = [...prevValues];
                  //     updatedValues[index] = e;
                  //     return updatedValues;
                  //   });
                }}
              >
                {input.value.map((option: any, optionIndex: number) => (
                  <div
                    key={`intruct-input-value-options=${optionIndex}`}
                    className="flex items-center w-full"
                  >
                    <RadioGroupItem value={option.value_name} />
                    <div className="w-full mr-2">
                      <Input
                        id={`input-${index}`}
                        className="w-full border-none pointer-events-none shadow-none text-sm focus-visible:ring-transparent focus-visible:placeholder:text-secondary-500 focus-visible:placeholder:font-semibold  rounded-md px-2 py-2 placeholder:border-stroke-card "
                        value={option.value_name as string}
                        contentEditable={false}
                        maxLength={90}
                      />
                    </div>
                  </div>
                ))}
              </RadioGroup>
            )}

            {input.mode === 'fileUpload' && (
              <div>
                <FileUploadInput index={index} />
              </div>
            )}
          </div>
        );
      })}
    </Flex>
  );
};

export default InstructBotObjectives;
