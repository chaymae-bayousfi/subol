// import type {User} from "./ProfileCards";

// interface EditProps {
//   user: User;
//   onConfirm: () => void | Promise<void>;
//   onCancel: () => void;
// }
// export function editingCard({user, onCancel, onConfirm}: EditProps){
//     return
//         <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50">
//       <div className="bg-[#101813] border border-[#1D2921] p-6 rounded-lg max-w-xl w-full">
//         <h2 className="text-white text-lg font-semibold">
//           Edit Profile
//         </h2>
        
//         <div className="flex justify-end gap-3 mt-6">
//           <button onClick={onCancel}
//             className="text-gray-300 px-4 py-2 rounded-lg border border-[#FF6262]/90 hover:bg-[#FF6262]/20">
//             Cancel
//           </button>
//           <button
//             onClick={onConfirm}
//             className="text-white px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700">
//             save
//           </button>
//         </div>
//       </div>
//     </div>
// }