export const GradientBg = () => {
  return (
    <div aria-hidden="true" className="absolute inset-0 -z-10 overflow-hidden bg-white">
      <div className="absolute left-16 top-full -mt-16 transform-gpu opacity-50 blur-3xl xl:left-1/2 xl:-ml-80">
        <div
          className="aspect-[1154/678] w-[72.125rem] bg-gradient-to-br from-primary to-primary"
          style={{
            clipPath: `polygon( 100% 38.5%, 82.6% 100%, 60.2% 37.7%, 52.4% 32.1%, 47.5% 41.8%, 45.2% 65.6%, 27.5% 23.4%, 0.1% 35.3%, 17.9% 0%, 27.7% 23.4%, 76.2% 2.5%, 74.2% 56%, 100% 38.5%)`,
          }}
        ></div>
      </div>
      <div className="absolute inset-x-0 bottom-0 h-px bg-gray-200"></div>
    </div>
  );
};
