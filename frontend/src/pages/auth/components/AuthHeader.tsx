
import Logo from "@/components/logo";


export default function AuthHeader() {
  return (
    <header className="flex h-[4.125rem] items-center justify-between border-b border-[#29312b] px-5 sm:px-8 lg:px-12">
      <Logo />

      <div className="flex items-center gap-5 sm:gap-8">
        <button
          type="button"
          onClick={() => {
            if (window.history.length > 1) {
              window.history.back();
            } else {
              window.location.href = "/";
            }
          }}
          className="text-xs font-medium uppercase tracking-wider text-[#c4cac5] transition-colors hover:text-white sm:text-sm"
        >
          ← Go Back
        </button>
      </div>
    </header>
  );
}
