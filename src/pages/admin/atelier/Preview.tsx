import { useEffect, useRef, useState } from "react";
import { Eye, LoaderCircle, Monitor, Smartphone, X } from "lucide-react";
import { adminCall, btn } from "../ui";
import type { Section } from "./ProjectPage";
import { Block, ErrorLine, useFail } from "./shared";

/*
 * « Aperçu vu par le client » (16/12/2026): the REAL space of the client, as he sees it (same tabs, same 3D, same photos), in a
 * frame of the admin, read only. The server gives a short token (30 minutes) for this client and this commission; the frame is
 * named with it (src/lib/preview.ts), so the space sends it with each call and never writes (server/atelier/auth.ts refuses
 * every write; src/components/atelier/PreviewGuard.tsx says so). Seen as on a computer (1280 × 800) or on an iPhone (390 × 844),
 * drawn smaller when the column is narrower. In English, as at his place.
 */

type Device = "desktop" | "phone";
const SIZES: Record<Device, { w: number; h: number }> = { desktop: { w: 1280, h: 800 }, phone: { w: 390, h: 844 } };

export default function Preview({ token, project, onExpired }: Section) {
  const [frame, setFrame] = useState<{ token: string; path: string } | null>(null);
  const [device, setDevice] = useState<Device>("desktop");
  const [busy, setBusy] = useState(false);
  const [err, fail, setErr] = useFail(onExpired);

  const load = async () => {
    setBusy(true);
    setErr("");
    try {
      const r = (await adminCall(token, "POST", "/api/admin/atelier/projects/" + project.id + "/preview")) as { token: string; path: string };
      setFrame({ token: r.token, path: r.path });
    } catch (x) {
      fail(x);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Block
      id="apercu"
      title="Aperçu vu par le client"
      intro="Son vrai espace, exactement comme il le voit (mêmes onglets, même 3D, mêmes photos), en lecture seule : rien n'est envoyé au client ni enregistré. L'aperçu reste ouvert 30 minutes ; « Actualiser » le relance."
      aside={
        <div className="flex gap-2">
          <button type="button" className={btn} onClick={() => void load()} disabled={busy} data-preview>
            {busy ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : <Eye className="size-4" aria-hidden="true" />} {frame ? "Actualiser l'aperçu" : "Voir l'aperçu"}
          </button>
          {frame ? (
            <button type="button" className={btn} onClick={() => setFrame(null)} aria-label="Fermer l'aperçu">
              <X className="size-4" aria-hidden="true" />
            </button>
          ) : null}
        </div>
      }
    >
      <ErrorLine text={err} />
      {frame ? (
        <div className="grid gap-4" data-preview-view data-preview-device={device}>
          <div className="flex flex-wrap items-center justify-between gap-3 border border-rose-light/50 bg-rose-deep/20 px-4 py-3" data-preview-banner>
            <p className="text-base text-white">
              <Eye className="me-2 inline size-4 text-rose-light" aria-hidden="true" />
              Aperçu : vu par le client <span className="text-mist">· lecture seule</span>
            </p>
            <div role="radiogroup" aria-label="Taille de l'écran" className="flex gap-1 rounded-full border border-white/15 p-1">
              {(["desktop", "phone"] as const).map((d) => (
                <button
                  key={d}
                  type="button"
                  role="radio"
                  aria-checked={device === d}
                  onClick={() => setDevice(d)}
                  data-preview-device-choice={d}
                  className={"inline-flex min-h-10 items-center gap-2 rounded-full px-4 text-base transition-colors " + (device === d ? "bg-white text-ink" : "text-bone hover:text-white")}
                >
                  {d === "desktop" ? <Monitor className="size-4" aria-hidden="true" /> : <Smartphone className="size-4" aria-hidden="true" />}
                  {d === "desktop" ? "Ordinateur" : "iPhone"}
                </button>
              ))}
            </div>
          </div>
          <DeviceFrame key={frame.token + device} device={device} name={"bj-preview:" + frame.token} src={frame.path} />
        </div>
      ) : null}
    </Block>
  );
}

/** The space at the size of the device, drawn smaller to fit the column (never larger than life). */
function DeviceFrame({ device, name, src }: { device: Device; name: string; src: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const el = box.current;
    if (!el) return undefined;
    const read = () => setWidth(el.clientWidth);
    read();
    const ro = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(read);
    ro?.observe(el);
    return () => ro?.disconnect();
  }, []);
  const size = SIZES[device];
  const scale = width > 0 ? Math.min(1, width / size.w) : 1;
  return (
    <div ref={box} className="w-full">
      <div
        className={"relative mx-auto overflow-hidden border border-white/20 bg-ink " + (device === "phone" ? "rounded-[1.75rem]" : "")}
        style={{ width: Math.round(size.w * scale), height: Math.round(size.h * scale) }}
        data-preview-frame={device}
      >
        <iframe
          name={name}
          src={src}
          title="Aperçu : vu par le client"
          className="absolute top-0 left-0 border-0 bg-ink"
          style={{ width: size.w, height: size.h, transform: "scale(" + scale + ")", transformOrigin: "0 0" }}
        />
      </div>
    </div>
  );
}
