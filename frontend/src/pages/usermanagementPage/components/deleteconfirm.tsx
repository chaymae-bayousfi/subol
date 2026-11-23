interface confirm {
      onConfirm: () => void;
      onCancel: () => void;
}
export default function deletconfirm({onCancel , onConfirm}:confirm) {
    return(
        <div className="fixed inset-0 bg-black/80 flex
            items-center justify-center p-4">
                  <div className="bg-[#101813] border border-[#1D2921] p-6 rounded-lg
                  max-w-xl w-full">
                  <button onClick={onCancel}
                        className="mt-6 text-[#5B8968] rounded px-4 rounded-lg border border-[#FF6262]/90 bg-[#FF6262]/40
                         hover:bg-[#294F38] transition-colors duration-300 cursor-pointer">
                              close
                  </button>
                  <button onClick={onConfirm}
                        className="mt-6 text-[#5B8968] rounded px-4 bg-[#1F3D2B] hover:bg-[#294F38]
                        transition-colors duration-300 cursor-pointer">
                              confirm
                  </button>
                  </div>
            </div>
    );
}