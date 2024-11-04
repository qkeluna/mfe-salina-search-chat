interface Props {
  children: React.ReactNode;
}

export const SourceCard = ({ children }: Props) => {
  return (
    <div className="bg-home-card border border-solid border-stroke-card px-6 py-4 rounded-md hover:bg-hover-dropdown text-text-main">
      {children}
    </div>
  );
};
