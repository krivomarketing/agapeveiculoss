import { AppProvider } from "@/components/app-provider";
import { Header } from "@/components/header";
import { Hero } from "@/components/hero";
import { Services } from "@/components/services";
import { Stock } from "@/components/stock";
import { Simulator } from "@/components/simulator";
import { About } from "@/components/about";
import { Contact } from "@/components/contact";
import { Footer } from "@/components/footer";
import { WhatsAppFab } from "@/components/whatsapp-fab";

export default function Home() {
  return (
    <AppProvider>
      <Header />
      <main>
        <Hero />
        <Services />
        <Stock />
        <Simulator />
        <About />
        <Contact />
      </main>
      <Footer />
      <WhatsAppFab />
    </AppProvider>
  );
}
