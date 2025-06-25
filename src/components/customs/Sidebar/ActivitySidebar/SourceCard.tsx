interface Props {
  children: React.ReactNode;
}

export const SourceCard = ({ children }: Props) => {
  return (
    <div className="bg-card-main px-6 py-4 rounded-md hover:bg-hover-dropdown text-text-main">
      {children}
    </div>
  );
};
