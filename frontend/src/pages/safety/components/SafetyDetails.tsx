import type { SafetyGuide } from './FirstAidsData';
import { ListOrdered } from "lucide-react";

interface GuideDetailsProps {
      guide: SafetyGuide;
      onClose: () => void;
}
export default function GuideDetails({guide, onClose}: GuideDetailsProps) {
      return (
            <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50">
                  <div className="bg-[#101813] border border-[#1D2921] p-6 rounded-lg
                  max-w-xl w-full">
                        <h2 className=" font-bold text-lg sm:text-xl text-stone-100 mb-2 sm:mb-3">
                              {guide.title}
                        </h2>
                        <p className="text-stone-400 mb-4">
                              {guide.summary}
                        </p>
                        <h3 className="inline-flex items-center gap-2 text-[#D9A477] font-semibold mb-3">
                              <ListOrdered size={16} className="text-[#D9A477]" />
                              Protocol Steps
                        </h3>
                        <ul className="space-y-3">
                              {guide.steps.map((step) => (
                                    <li  className="text-stone-300 text-sm">
                                          {step}
                                    </li>
                              ))}
                        </ul>
                        <button onClick={onClose}
                              className="mt-6 text-[#5B8968] rounded px-4 bg-[#1F3D2B] hover:bg-[#294F38]
             transition-colors duration-300 cursor-pointer">
                                    close
                        </button>
                  </div>
            </div>
      );
}
