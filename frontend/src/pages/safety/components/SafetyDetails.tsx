import type { SafetyGuide } from './FirstAidsData';

interface GuideDetailsProps {
      guide: SafetyGuide;
      onClose: () => void;
}
export default function GuideDetails({guide, onClose}: GuideDetailsProps) {
      return (
            <div className="fixed inset-0 bg-black/80 flex
            items-center justify-center p-4">
                  <div className="bg-[#18181b] p-6 rounded-lg
                  max-w-xl w-full">
                        <h2 className="text-xl font-bold text-white mb-3">
                              {guide.title}
                        </h2>
                        <p className="text-gray-400 mb-4">
                              {guide.summary}
                        </p>
                        <h3 className="text-white font-semibold mb-3">
                              Instructions
                        </h3>
                        <ul className="space-y-3">
                              {guide.steps.map((step, index) => (
                                    <li key={index} className="text-gray-300 text-sm">
                                          {step}
                                    </li>
                              ))}
                        </ul>
                        <button onClick={onClose}
                              className="mt-6 bg-emerald-600 px-4 py-2
                              rounded text-white">
                              Close
                        </button>
                  </div>
            </div>
      );
}