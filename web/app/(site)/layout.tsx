import Sprite from "@/components/Sprite";
import SiteFooter from "@/components/SiteFooter";
import SiteScripts from "@/components/SiteScripts";

// Public website pages: icon sprite, footer, floating actions and the site scripts.
export default function SiteLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      <a className="skip-link" href="#main">Skip to main content</a>
      <Sprite />
      {children}
      <SiteFooter />
      <SiteScripts />
    </>
  );
}
