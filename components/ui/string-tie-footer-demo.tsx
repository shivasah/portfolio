// Browser-only React component.

import StringTieFooter from "@/components/ui/string-tie-footer"

// The footer at the end of a page: scroll down and the cord winds itself shut.
export default function DemoScroll() {
  return (
    <div className="w-full bg-background text-foreground">
      <section className="mx-auto flex min-h-[110svh] max-w-3xl flex-col justify-center gap-6 px-4 py-24">
        <p className="text-sm uppercase tracking-[0.2em] text-muted-foreground">Case study · 04 / 04</p>
        <h1 className="font-serif text-5xl leading-[1.05] tracking-tight sm:text-7xl">
          That&rsquo;s the whole story — the brief, the mess in the middle, and the thing we shipped.
        </h1>
        <p className="max-w-xl text-lg text-muted-foreground">
          Keep scrolling. The envelope at the bottom seals itself as it comes into view; click either button to open it
          again.
        </p>
        <div className="mt-6 h-px w-full bg-border" />
      </section>
      <StringTieFooter
        meta={[]}
        email="shivasah@outlook.com"
        phone=""
        links={[{label: "LinkedIn", href: "https://linkedin.com/in/shivasah"}]}
        signature={[]}
        signatureImage="assets/shiva-wordmark-light-v125.svg"
        signatureLabel="Signed, Shiva Sah"
        tapes={["Looking Forward to", "Connect with You!"]}
        note={{
          kicker: "P.S.",
          text: "Have a complex product to untangle? Let’s talk design, systems or mentoring.",
          cta: "Write to Shiva",
        }}
        accent="#155947" cord="#6ba68a"
        fontDisplay="Inter, Arial, sans-serif"
        fontSans="Inter, Arial, sans-serif"
        height="100svh"
      />
    </div>
  )
}

