export const AppTitle = ({ title, subtitle }: { title: string; subtitle: string }) => {
  return (
    <>
      <div className="flex items-center gap-2 justify-center">
        <div className="space-y-2 text-center">
          <h4 className="font-bold text-3xl">{title}</h4>
          <p className="text-gray-400 text-base">{subtitle}</p>
        </div>
      </div>
    </>
  );
};
