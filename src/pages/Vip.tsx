import { useEffect, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router";
import BrandIcon from "@/components/BrandIcon";
import { SpaceDoor, SpaceGate, SpaceSkeleton, useSpace } from "@/components/atelier/space/Shell";
import { SecurityPanel } from "@/components/atelier/Security";
import { Msg, WhatsAppLink } from "@/components/atelier/ui";
import { Navigate, useI18n } from "@/i18n";
import { PRIVATE_ONLY } from "@/lib/private";
import { HAS_SERVER, waLink } from "@/lib/site";
import { claimLegacy } from "@/lib/space";
import Salon from "@/pages/atelier/Salon";

/**
 * The private space of a client (/vip). Since 15/12/2026 one space and one door, CLIENT ACCESS (src/components/atelier/space/):
 * signed in, « Le Salon » (src/pages/atelier/Salon.tsx), each commission at /vip/project/<id>/<tab>. The older personal link
 * (/vip/<token>) and the older access code lead to the creation of his access, like an invitation (his older space has moved
 * into his commission: server/atelier/legacy.ts), or to signing in when he already has one: never a dead page.
 */
export default function Vip() {
  const { token } = useParams();
  const [params] = useSearchParams();
  const { t } = useI18n();
  const w = t.vip;

  // The version online without its server: the space opens soon, the pieces come by WhatsApp meanwhile.
  if (!HAS_SERVER) {
    return (
      <section className="mx-auto max-w-xl px-5 pt-40 pb-24 sm:px-8" data-vip-soon>
        <p className="eyebrow">{w.eyebrow}</p>
        <h1 className="title-caps tracking-[0.12em] mt-4 t-hero ">{w.title}</h1>
        <p className="mt-5 text-base text-bone">{w.soon}</p>
        <a href={waLink(w.soonMessage)} target="_blank" rel="noreferrer" className="btn-primary mt-10 w-full sm:w-auto">
          <BrandIcon name="whatsapp" className="size-5" /> {t.contact.openWhatsapp}
        </a>
      </section>
    );
  }

  if (token) return <OlderLink token={token} />;
  if (params.get("tab") === "security") return <Navigate to="/vip/security" replace />;
  return (
    <SpaceGate area="salon">
      <Salon />
    </SpaceGate>
  );
}

/** The security of his access (/vip/security): the second step, the password, the devices, the sign-ins. */
export function VipSecurity() {
  return (
    <SpaceGate area="security">
      <SecurityRoom />
    </SpaceGate>
  );
}

function SecurityRoom() {
  const { t } = useI18n();
  const { refresh } = useSpace();
  return (
    <section className="wrap pt-14 lg:pt-20" data-space-security>
      <p className="eyebrow">{t.privateAtelier.eyebrow}</p>
      <h1 className="title-caps mt-4 t-hero tracking-[0.12em]">{t.privateAtelier.security.title}</h1>
      <div className="mt-12">
        <SecurityPanel onOut={() => void refresh()} />
      </div>
    </section>
  );
}

type Older = { s: "checking" } | { s: "signin" } | { s: "paused" } | { s: "wait" } | { s: "missing" };

/** The older personal link of a client: the creation of his access (an invitation made for him), or signing in. */
function OlderLink({ token }: { token: string }) {
  const { t, path } = useI18n();
  const w = t.privateAtelier.space.legacy;
  const navigate = useNavigate();
  const [state, setState] = useState<Older>({ s: "checking" });

  useEffect(() => {
    let alive = true;
    void claimLegacy({ token }).then((a) => {
      if (!alive) return;
      if (a.state === "invite") navigate(path("/vip/invite/" + a.token), { replace: true, state: { moved: true } });
      else if (a.state === "signin") setState({ s: "signin" });
      else if (a.state === "paused") setState({ s: "paused" });
      else if (a.state === "wait") setState({ s: "wait" });
      else setState({ s: "missing" });
    });
    return () => {
      alive = false;
    };
  }, [token, navigate, path]);

  if (state.s === "checking") return <SpaceSkeleton rows={1} />;
  if (state.s === "missing") return <SpaceDoor lost onSignedIn={() => navigate(path("/vip"), { replace: true })} />;
  if (state.s === "signin") {
    return (
      <div data-legacy-signin>
        <p className={"mx-auto max-w-xl px-5 text-base text-white sm:px-8 " + (PRIVATE_ONLY ? "pt-10" : "pt-36")}>{w.hasAccess}</p>
        <SpaceDoor onSignedIn={() => navigate(path("/vip"), { replace: true })} />
      </div>
    );
  }
  return (
    <section className={"mx-auto max-w-xl px-5 pb-24 sm:px-8 " + (PRIVATE_ONLY ? "pt-12" : "pt-36 lg:pt-44")} data-legacy-state={state.s}>
      <p className="eyebrow">{t.privateAtelier.nav}</p>
      <Msg tone="error" className="mt-6">
        {state.s === "paused" ? w.paused : t.privateAtelier.signin.wait}
      </Msg>
      <div className="mt-10">
        <WhatsAppLink message={t.privateAtelier.whatsappMessage}>{t.privateAtelier.whatsappHouse}</WhatsAppLink>
      </div>
    </section>
  );
}
