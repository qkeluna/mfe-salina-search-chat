interface TagProps {
  children?: any;
}

export const assistantMarkdown = {
  h1: ({ children, ...props }: TagProps) => (
    <h1
      className="text-4xl font-extrabold tracking-tight lg:text-5xl"
      {...props}
    >
      {children}
    </h1>
  ),
  h2: ({ children, ...props }: TagProps) => (
    <h2
      className="pb-2 text-3xl font-semibold tracking-tight first:mt-0"
      {...props}
    >
      {children}
    </h2>
  ),
  h3: ({ children, ...props }: TagProps) => (
    <h3 className="text-2xl font-semibold tracking-tight" {...props}>
      {children}
    </h3>
  ),
  h4: ({ children, ...props }: TagProps) => (
    <h4 className="text-xl font-semibold tracking-tight" {...props}>
      {children}
    </h4>
  ),
  blockquote: ({ children, ...props }: TagProps) => (
    <blockquote className="mt-6 border-l-2 pl-6 italic" {...props}>
      {children}
    </blockquote>
  ),
  p: ({ children, ...props }: TagProps) => (
    <p className="my-2.5 whitespace-pre-line break-words" {...props}>
      {children}
    </p>
  ),
  a: ({ children, ...props }: TagProps) => (
    <a
      className="text-primary-500 underline text-xs cursor-pointer bg-[#e8f1ff] px-[2px]"
      target="_blank"
      {...props}
    >
      {children}
    </a>
  ),
  sub: ({ children, ...props }: TagProps) => (
    <sub
      className="text-primary-500 underline text-xxs cursor-pointer bg-[#e8f1ff] px-[2px]"
      {...props}
    >
      {children}
    </sub>
  ),
  sup: ({ children, ...props }: TagProps) => (
    <sub
      className="text-primary-500 underline text-xxs cursor-pointer bg-[#e8f1ff] px-[2px]"
      {...props}
    >
      {children}
    </sub>
  ),
  table: ({ ...props }) => (
    <table className="custom-table overflow-auto" {...props} />
  ),
  th: ({ ...props }) => (
    <th className="custom-table min-w-[100px] th" {...props} />
  ),
  td: ({ ...props }) => (
    <td className="custom-table td min-w-[100px]" {...props} />
  ),
  li: ({ children, ...props }: TagProps) => {
    return (
      <li className="mb-2" {...props}>
        {children}
      </li>
    );
  },
  ul: ({ children, ...props }: TagProps) => {
    return (
      <ul
        className="mb-2 list-inside list-disc text-[1rem] [&_p]:inline"
        {...props}
      >
        {children}
      </ul>
    );
  },
  ol: ({ children, ...props }: TagProps) => {
    return (
      <ol className="mb-2 ml-4 list-decimal text-[1rem]" {...props}>
        {children}
      </ol>
    );
  },
  strong: ({ children, ...props }: TagProps) => {
    return (
      <strong className="text-black" {...props}>
        {children}
      </strong>
    );
  },
};
