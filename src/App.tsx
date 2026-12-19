import { Fragment, Suspense, useEffect, type ReactNode } from "react";
import { Route, Routes, useParams } from "react-router";
import Layout from "@/components/Layout";
import Logo from "@/components/Logo";
import { lazyPart } from "@/lib/lazy";
import { PRIVATE_ONLY } from "@/lib/private";
import { PREVIEW } from "@/lib/preview";
import PreviewGuard from "@/components/atelier/PreviewGuard";
import { DEFAULT_LOCALE, LOCALES, Navigate } from "@/i18n";
import About from "@/pages/About";
import Atelier from "@/pages/Atelier";
import Boxes from "@/pages/Boxes";
import ArtOfSettingPage from "@/pages/ArtOfSetting";
import Contact from "@/pages/Contact";
import { CreationsParam, CreationsSubParam } from "@/pages/Collection";
import Creations from "@/pages/Creations";
import Home from "@/pages/Home";
import Legal, { Privacy } from "@/pages/Legal";
import NotFound from "@/pages/NotFound";
import PiecePage from "@/pages/PiecePage";
import Press from "@/pages/Press";
import Players, { PlayerPage } from "@/pages/Players";
import Process from "@/pages/Process";

// The back-office and the private 3D links are loaded only when they are opened.
const Admin = lazyPart(() => import("@/pages/Admin"));
const ViewLink = lazyPart(() => import("@/pages/ViewLink"));
// The embed code of a 3D link (/embed/<token>): the viewer alone, in a frame of another site.
const Embed3D = lazyPart(() => import("@/pages/Embed3D"));
// A share link sealed on the admin's device (/s/<token>): decrypted in the browser of the client.
const SealedView = lazyPart(() => import("@/pages/SealedView"));
const Vip = lazyPart(() => import("@/pages/Vip"));
// The Private Atelier (27/11/2026): the invitation, the sign-in link, a project of the client (src/pages/atelier/).
const ClientInvite = lazyPart(() => import("@/pages/atelier/ClientInvite"));
const ClientSignin = lazyPart(() => import("@/pages/atelier/ClientSignin"));
const ClientProject = lazyPart(() => import("@/pages/atelier/ClientProject"));
const VipSecurity = lazyPart(() => import("@/pages/Vip").then((m) => ({ default: m.VipSecurity })));
const SpaceSettings = lazyPart(() => import("@/pages/atelier/SpaceSettings"));
const SpaceAtelier = lazyPart(() => import("@/pages/atelier/SpaceAtelier"));
const SpaceInspiration = lazyPart(() => import("@/pages/atelier/SpaceInspiration"));
// The AI Creation Studio (Phase 2, 27/11/2026): « Create your own piece », and a studio reached again by its private link.
const Studio = lazyPart(() => import("@/pages/Studio"));
// The 3D lab (pictures of the editor, comparisons of the diamonds): on the Mac only, never in the built site.
const Lab3D = import.meta.env.DEV ? lazyPart(() => import("@/pages/Lab3D")) : null;
// The lab of the new 3D engine (comparisons with the iJewel3D editor's pictures): on the Mac only too.
const LabTp = import.meta.env.DEV ? lazyPart(() => import("@/pages/LabTp")) : null;

/**
 * A page of one piece, person or collection starts afresh when its address
 * changes: the scroll animations (pins, split titles) of the previous one are
 * removed with it instead of being updated in place.
 */
function OnePerAddress({ children }: { children: ReactNode }) {
  const { slug = "" } = useParams();
  return <Fragment key={slug}>{children}</Fragment>;
}

/** The pages of the site, the same in every language: at the root in English, under /fr, /es and /ar. */
function pages(prefix: string) {
  return (
    <>
      <Route index element={<Home />} />
      <Route path="creations" element={<Creations />} />
      <Route path="creations/:slug" element={<OnePerAddress><CreationsParam /></OnePerAddress>} />
      <Route path="creations/:slug/:sub" element={<OnePerAddress><CreationsSubParam /></OnePerAddress>} />
      <Route path="pieces" element={<Navigate to="/creations" replace />} />
      <Route path="pieces/:slug" element={<OnePerAddress><PiecePage /></OnePerAddress>} />
      <Route path="capsules/*" element={<Navigate to="/creations" replace />} />
      <Route path="players" element={<Players />} />
      <Route path="players/:slug" element={<OnePerAddress><PlayerPage /></OnePerAddress>} />
      <Route path="atelier" element={<Atelier />} />
      {/* (08/12/2026) The five stations of the atelier, each a chapter at its own address (src/data/atelierTour.ts); the twelve
          techniques of The Art of Setting keep their pages. */}
      <Route path="atelier/:chapter" element={<Atelier />} />
      <Route path="atelier/art-of-setting/:setting" element={<ArtOfSettingPage />} />
      <Route path="boxes" element={<Boxes />} />
      {/* The boxes have no page of their own: an old address (a box removed by Yoni) leads to the page of the trunks. */}
      <Route path="boxes/:slug" element={<Navigate to="/boxes" replace />} />
      <Route path="process" element={<Process />} />
      <Route path="about" element={<About />} />
      <Route path="press" element={<Press />} />
      <Route path="contact" element={<Contact />} />
      <Route path="legal" element={<Legal />} />
      <Route path="privacy" element={<Privacy />} />
      {/* The private space of the clients: their pieces in 3D. */}
      <Route path="vip" element={<Suspense fallback={null}><Vip /></Suspense>} />
      <Route path="vip/:token" element={<Suspense fallback={null}><Vip /></Suspense>} />
      <Route path="vip/invite/:token" element={<Suspense fallback={null}><ClientInvite /></Suspense>} />
      <Route path="vip/signin/:token" element={<Suspense fallback={null}><ClientSignin /></Suspense>} />
      <Route path="vip/project/:id" element={<Suspense fallback={null}><ClientProject /></Suspense>} />
      {/* The client space of 15/12/2026: a tab of a commission at its own address, the security of the access, The Art of
          Setting, From the Atelier and the Inspiration Board (these addresses before vip/:token, an older link). */}
      <Route path="vip/project/:id/:tab" element={<Suspense fallback={null}><ClientProject /></Suspense>} />
      <Route path="vip/security" element={<Suspense fallback={null}><VipSecurity /></Suspense>} />
      <Route path="vip/art-of-setting" element={<Suspense fallback={null}><SpaceSettings /></Suspense>} />
      <Route path="vip/art-of-setting/:setting" element={<Suspense fallback={null}><SpaceSettings /></Suspense>} />
      <Route path="vip/from-the-atelier" element={<Suspense fallback={null}><SpaceAtelier /></Suspense>} />
      <Route path="vip/from-the-atelier/:slug" element={<Suspense fallback={null}><SpaceAtelier /></Suspense>} />
      <Route path="vip/inspiration" element={<Suspense fallback={null}><SpaceInspiration /></Suspense>} />
      <Route path="create" element={<Suspense fallback={null}><Studio /></Suspense>} />
      <Route path="create/:token" element={<Suspense fallback={null}><Studio /></Suspense>} />
      <Route path="*" element={<NotFound />} key={prefix + "*"} />
    </>
  );
}

/** Any other address, from a private page opened alone: the server decides (« Coming soon » for this visitor). */
function Elsewhere() {
  useEffect(() => {
    window.location.reload();
  }, []);
  return null;
}

/**
 * A private page opened alone, while the site is under construction (src/lib/private.ts): the 3D link (or its embed code)
 * or the client space, with the mark and the name of the house only; no menu, no other page of the site.
 */
function PrivateApp() {
  const viewLink = <Suspense fallback={null}><ViewLink /></Suspense>;
  const sealed = <Suspense fallback={null}><SealedView /></Suspense>;
  const embed = <Suspense fallback={null}><Embed3D /></Suspense>;
  // The client space alone (a client without the site under construction): the same thin line as inside the site, the monogram
  // alone at the start at the size of the site's, the name of the house in the middle of the bar from a tablet (Yoni, 16/12/2026;
  // the mock-up B of 19/12), then the bell, the security of his access and signing out (data-space-actions), no menu of the site.
  const space = (page: ReactNode) => (
    <div className="min-h-svh bg-ink" data-private-page>
      <header className="fixed inset-x-0 top-0 z-50 border-b border-white/10 bg-ink" data-site-header="space">
        <div className="relative mx-auto flex h-14 max-w-frame items-center justify-between gap-2 px-4 sm:px-8 lg:px-12" data-space-header>
          <span data-brand className="relative z-10 flex min-h-11 shrink-0 items-center">
            <Logo variant="mark" className="h-[2.65rem] w-[3.6rem] shrink-0 desk:h-[3.1rem] desk:w-[4.2rem]" />
          </span>
          <span data-wordmark aria-hidden="true" className="absolute top-1/2 left-1/2 hidden min-h-10 w-[9.5rem] -translate-x-1/2 -translate-y-1/2 items-center justify-center md:flex desk:w-[12.5rem]">
            <Logo variant="wordmark" position="center" className="aspect-[10.152] w-full" />
          </span>
          <div className="relative z-10 flex shrink-0 items-center" data-space-actions />
        </div>
      </header>
      <div className="pt-14">
        <Suspense fallback={null}>{page}</Suspense>
      </div>
      {PREVIEW ? <PreviewGuard /> : null}
    </div>
  );
  const vip = space(<Vip />);
  return (
    <Routes>
      {["", ...LOCALES.filter((l) => l !== DEFAULT_LOCALE).map((l) => l + "/")].map((prefix) => (
        <Fragment key={"private-" + prefix}>
          <Route path={prefix + "view/:token"} element={viewLink} />
          <Route path={prefix + "embed/:token"} element={embed} />
          <Route path={prefix + "s/:token"} element={sealed} />
          <Route path={prefix + "vip"} element={vip} />
          <Route path={prefix + "vip/:token"} element={vip} />
          <Route path={prefix + "vip/invite/:token"} element={space(<ClientInvite />)} />
          <Route path={prefix + "vip/signin/:token"} element={space(<ClientSignin />)} />
          <Route path={prefix + "vip/project/:id"} element={space(<ClientProject />)} />
          <Route path={prefix + "vip/project/:id/:tab"} element={space(<ClientProject />)} />
          <Route path={prefix + "vip/security"} element={space(<VipSecurity />)} />
          <Route path={prefix + "vip/art-of-setting"} element={space(<SpaceSettings />)} />
          <Route path={prefix + "vip/art-of-setting/:setting"} element={space(<SpaceSettings />)} />
          <Route path={prefix + "vip/from-the-atelier"} element={space(<SpaceAtelier />)} />
          <Route path={prefix + "vip/from-the-atelier/:slug"} element={space(<SpaceAtelier />)} />
          <Route path={prefix + "vip/inspiration"} element={space(<SpaceInspiration />)} />
        </Fragment>
      ))}
      <Route path="*" element={<Elsewhere />} />
    </Routes>
  );
}

export default function App() {
  if (PRIVATE_ONLY) return <PrivateApp />;
  const viewLink = <Suspense fallback={null}><ViewLink /></Suspense>;
  const sealed = <Suspense fallback={null}><SealedView /></Suspense>;
  const embed = <Suspense fallback={null}><Embed3D /></Suspense>;
  return (
    <Routes>
      {/* A private 3D link sent to a client: its own sober page, without the menu of the site. */}
      <Route path="view/:token" element={viewLink} />
      {LOCALES.filter((l) => l !== DEFAULT_LOCALE).map((l) => (
        <Route key={"view-" + l} path={l + "/view/:token"} element={viewLink} />
      ))}
      {/* The embed code of a 3D link: the viewer alone, as large as the frame of the other site. */}
      <Route path="embed/:token" element={embed} />
      {LOCALES.filter((l) => l !== DEFAULT_LOCALE).map((l) => (
        <Route key={"embed-" + l} path={l + "/embed/:token"} element={embed} />
      ))}
      {/* A share link sealed on the admin's device: its own sober page too (it speaks the language of the browser). */}
      <Route path="s/:token" element={sealed} />
      {LOCALES.filter((l) => l !== DEFAULT_LOCALE).map((l) => (
        <Route key={"s-" + l} path={l + "/s/:token"} element={sealed} />
      ))}
      <Route element={<Layout />}>
        {pages("")}
        {LOCALES.filter((l) => l !== DEFAULT_LOCALE).map((l) => (
          <Route key={l} path={l}>
            {pages(l)}
          </Route>
        ))}
      </Route>
      {/* The back-office, in French for the owner: one address only, its own sober page without the menu of the site. */}
      <Route path="admin" element={<Suspense fallback={null}><Admin /></Suspense>} />
      {Lab3D ? <Route path="lab3d" element={<Suspense fallback={null}><Lab3D /></Suspense>} /> : null}
      {LabTp ? <Route path="labtp" element={<Suspense fallback={null}><LabTp /></Suspense>} /> : null}
    </Routes>
  );
}
