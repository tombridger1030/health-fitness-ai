"use client";

export function FinalCTA() {
  const scrollToTools = () => {
    document.getElementById("tools")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section className="py-24 md:py-32 px-6">
      <div className="max-w-3xl mx-auto text-center">
        <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight text-[#0a0f1a] mb-6">
          Ready to Transform?
        </h2>
        <p className="text-lg text-[#64748b] mb-10">
          Start your journey today with our free AI-powered tools.
        </p>
        <button onClick={scrollToTools} className="gradient-button text-lg">
          Get Started Free
        </button>
        <p className="mt-6 text-sm text-[#94a3b8]">No account required</p>
      </div>
    </section>
  );
}
