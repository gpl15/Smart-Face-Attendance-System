const Loader = ({ fullScreen }) => {
  const dots = (
    <div className="flex items-center gap-1.5">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="h-2.5 w-2.5 rounded-full bg-scan-gradient animate-bounce"
          style={{ animationDelay: `${i * 0.12}s` }}
        />
      ))}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-mist-50 dark:bg-graphite-950">
        {dots}
      </div>
    );
  }
  return <div className="flex items-center justify-center py-10">{dots}</div>;
};

export default Loader;
