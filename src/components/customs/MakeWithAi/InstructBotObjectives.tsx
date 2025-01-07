/* eslint-disable react/no-array-index-key */
/* eslint-disable no-nested-ternary */
import { Input, Label } from '@/components/ui';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio';
import { useEffect, useRef } from 'react';
import { Textarea } from '@/components/ui/textarea';
import useInstructBotStore from '@/zustand/stores/instructBotStore';
import { useSearchParams } from 'react-router-dom';
import { cn } from '@/lib/utils';
import Flex from '@/components/customs/Wrappers/Flex';
import FileUploadInput from '@/components/customs/MakeWithAi/FileUploadInput';

type ObjectiveInputsProps = {
  objectiveInput: any[];
  isEmbed?: boolean;
};

/**
 * Renders the objectives for the instruct bot.
 * Accepts an array of objective inputs and an optional embed flag.
 *
 * @param {Array} objectiveInput - The list of objectives to display.
 * @param {boolean} [isEmbed] - Optional flag to indicate if the component is embedded.
 */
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
    setSelectedOption,
    clearPrompts,
  } = useInstructBotStore();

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
    setPrompts(objectiveInput);
    clearPrompts();
  }, []);

  const handleTextareaChange = (
    e: React.ChangeEvent<HTMLTextAreaElement>,
    index: number,
  ) => {
    const { value } = e.target;
    const trimmedValue = value.trim();

    if (trimmedValue === '') {
      const updatedValues = [...inputValues];
      updatedValues[index] = '';
      setInputValues(updatedValues);
      return;
    }

    const modifiedPrompts = prompts.map((obj, idx) => {
      if (idx === index) {
        return { ...obj, value: trimmedValue };
      }
      return obj;
    });

    setPrompts(modifiedPrompts);

    const updatedValues = [...inputValues];
    updatedValues[index] = trimmedValue;
    setInputValues(updatedValues);

    autoResizeTextarea(index);
  };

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
            </div>

            {input.mode === 'shortAnswer' && (
              <div>
                <Textarea
                  // eslint-disable-next-line no-return-assign
                  ref={(el) => (textareaRefs.current[index] = el)}
                  id={`instruct-bot-prompts-${index}`}
                  onChange={(e) => handleTextareaChange(e, index)}
                  placeholder="Enter input"
                  className={cn(
                    'min-h-0 h-10 pr-10 resize-none overflow-y-hidden bg-background-main border-stroke-card text-text-paragraph',
                    isEmbed && 'focus-visible:ring-0',
                  )}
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
                  onChange={(e) => handleTextareaChange(e, index)}
                  placeholder="Enter input"
                  className={cn(
                    'min-h-0 h-10 pr-10 resize-none overflow-y-hidden bg-background-main border-stroke-card text-text-paragraph',
                    isEmbed && 'focus-visible:ring-0',
                  )}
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
                  const updatedValues = [...inputValues];
                  updatedValues[index] = value;
                  setInputValues(updatedValues);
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
