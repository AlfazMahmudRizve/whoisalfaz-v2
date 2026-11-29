const steps = [
    {
        num: 1,
        title: "Discovery & Audit",
    },
    {
        num: 2,
        title: "Draft Strategy",
    },
    {
        num: 3,
        title: "Solution Build",
    },
    {
        num: 4,
        title: "Final & Support",
    }
];

export default function WorkflowSteps() {
    return (
        <div className="relative">
            {/* Connecting Line (Desktop) */}
            <div className="absolute top-1/2 left-0 w-full h-px bg-black/10 dark:bg-white/10 -translate-y-1/2 hidden lg:block"></div>

            <div className="flex flex-col sm:grid sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 lg:gap-8 relative z-10">
                {steps.map((step, i) => (
                    <div
                        key={i}
                        className="bg-[#fdfbf7] dark:bg-[#1c1a18] p-6 rounded-2xl border border-black/10 dark:border-white/10 w-full max-w-md sm:max-w-[240px] mx-auto flex sm:flex-col items-center sm:text-center text-left gap-4 sm:gap-0"
                    >
                        <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-[#efe9df] dark:bg-[#262421] flex items-center justify-center font-mono font-medium text-lg sm:text-xl shrink-0 sm:mx-auto sm:mb-6 border border-black/10 dark:border-white/10 text-[#1f1b16] dark:text-[#efe9de] tnum">
                            {step.num}
                        </div>
                        <div className="flex-1">
                            <div className="text-xs font-mono text-[#7b7266] dark:text-[#8a847a] mb-0.5 sm:hidden">
                                Step {step.num}
                            </div>
                            <h3 className="text-[#1f1b16] dark:text-[#efe9de] font-medium text-sm sm:text-base">
                                {step.title}
                            </h3>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
