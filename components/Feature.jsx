import { useSelector } from "react-redux";
import featureData from "@/data/featureData";
import { Leaf } from "lucide-react";
import {
  StaggerContainer,
  StaggerItem,
} from "@/components/shared/MotionPrimitives";

const Feature = () => {
  const language = useSelector((state) => state.language.language);
  const features = featureData[language] || featureData.en;

  return (
    <section className="relative z-20 -mt-6 w-full px-3 min-[360px]:px-4 sm:-mt-8 sm:px-6">
      <div className="wrapper">
        <StaggerContainer
          stagger={0.14}
          className="grid grid-cols-1 gap-2.5 min-[360px]:grid-cols-2 sm:gap-3.5 lg:grid-cols-4 lg:gap-4"
        >
          {features.map((feature, i) => (
            <StaggerItem key={i} duration={0.85} y={28} className="h-full">
              <div className="group flex h-full flex-col items-start gap-2.5 rounded-2xl border border-[#e6decb] bg-white/95 p-3.5 shadow-[0_8px_25px_rgba(33,59,28,0.05)] backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:border-[#678f56] hover:shadow-lg sm:flex-row sm:items-center sm:gap-3.5 sm:p-4 lg:p-5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#eaf2e3] to-[#d6e5cd] text-[#2c5224] shadow-xs transition-transform duration-300 group-hover:scale-110 sm:h-12 sm:w-12 sm:rounded-2xl">
                  {feature.icon}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <h3 className="!text-xs !font-bold text-[#1f3823] sm:!text-sm">
                      {feature.title}
                    </h3>
                    {i === 0 && (
                      <Leaf size={12} className="text-[#2c5224]" />
                    )}
                  </div>
                  <p className="mt-0.5 !text-[11px] leading-4 text-[#666f5f] sm:!text-xs">
                    {feature.description}
                  </p>
                </div>
              </div>
            </StaggerItem>
          ))}
        </StaggerContainer>
      </div>
    </section>
  );
};

export default Feature;
