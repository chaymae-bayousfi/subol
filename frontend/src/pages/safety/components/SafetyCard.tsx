import type { SafetyGuide } from './FirstAidsData';

interface GuideCardProps {
      guide: SafetyGuide;
      onClick: () => void;
}
export default function GuideCard({ guide, onClick }: GuideCardProps) {
      return (
            <div onClick={onClick}
                  className="bg-[#18181b] border border-gray-700
                  rounded-lg p-5 cursor-pointer">
                  <h3 className="text-white font-bold mb-2">
                        {guide.title}
                  </h3>
                  <p className="text-gray-400 text-sm">
                        {guide.summary}
                  </p>
                  <p className="text-emerald-400 text-sm mt-4">
                        View Guide →
                  </p>
            </div>
      );
}