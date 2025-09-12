interface Props {
  children: React.ReactNode;
}

export const SourceCard = ({ children }: Props) => {
  return (
    <div className="rounded-md bg-card-main p-4 text-text-main hover:bg-hover-dropdown">
      {children}
    </div>
  );
};
