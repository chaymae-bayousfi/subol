type PasswordStrengthProps = {
    password: string;
};

export default function PasswordStrength({
    password,
}: PasswordStrengthProps){
    if (!password) return null;

    let score=0;
    if(password.length >=8) score++;
    if(/[A-Z]/.test(password)) score++;
    if(/[0-9]/.test(password)) score++;
    if(/[^A-Za-z0-9]/.test(password)) score++;

    const levels = [
        { label: "Very Weak", color: "bg-red-500" },
        { label: "Weak", color: "bg-orange-500" },
        { label: "Fair", color: "bg-yellow-500" },
        { label: "Good", color: "bg-lime-500" },
        { label: "Strong", color: "bg-green-500" },
    ];
    const strength = levels[score];

    return(
        <div className="space-y-3 py-2">
            <div className="flex items-center justify-between text-xs">
                <span className="text-[#91a397]">
                    Password strength
                </span>

                <span  className="font-medium text-[#d6ddd7]">
                    {strength.label}
                </span>
            </div>

            <div className="h-1.5 overflow-hidden rounded-full bg-[#344339]">
                <div className={`h-full rounded-full transition-all duration-300 ${strength.color}`} style={{ width: `${score * 25}%` }} />
            </div>

            <p className="text-xs text-[#91a397]">
                Use at least 8 characters, uppercase letters,
                numbers and symbols.
            </p>
        </div>
    );
}