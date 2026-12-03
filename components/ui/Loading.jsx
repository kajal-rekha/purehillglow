import { MoonLoader } from "react-spinners";

const Loading = ({ isLoading = true, size = 24, color = "#24452c" }) => {
  if (isLoading === false) return null;

  return (
    <div className="inline-flex items-center justify-center">
      <MoonLoader
        color={color}
        loading={isLoading}
        size={size}
        aria-label="Loading Spinner"
        data-testid="loader"
      />
    </div>
  );
};

export default Loading;
