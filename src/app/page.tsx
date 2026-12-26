import { Nav } from "@/components/Nav";
import { SmoothScroll } from "@/components/SmoothScroll";
import { TriaHero } from "@/components/TriaHero";
import { EditorialGridSection } from "@/components/EditorialGridSection";
import { AgentCapabilitiesSection } from "@/components/AgentCapabilitiesSection";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#050606]">
      <SmoothScroll />
      <Nav />
      <main>
        <TriaHero />
        <EditorialGridSection />
        <AgentCapabilitiesSection />
      </main>
    </div>
  );
}
