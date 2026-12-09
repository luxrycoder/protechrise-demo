"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import type { Reach } from "@/content/new-home/types";
import { fmt } from "@/lib/new-home/tracks";
import { useStage } from "./kit";

const HubScene = dynamic(() => import("./hub-scene"), { ssr: false });

/** Global reach, after protechrise.com's own section, in 3D (hub-scene.tsx): the countries glide along a curved
 *  track and flow into the PR hub. The countries are also listed for screen readers. */
export function ReachHub({ reach }: { reach: Reach }) {
  const { ref, near, running } = useStage<HTMLDivElement>();
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    const mq = matchMedia("(max-width: 820px)");
    const on = () => setNarrow(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return (
    <section className="sec rh" id="reach" aria-labelledby="rh-title">
      <div className="wrap">
        <header className="sec-head">
          <span className="label">Global Reach</span>
          <h2 id="rh-title">Applications From Across the Map</h2>
          <p>It updates as new applications come in.</p>
        </header>
      </div>
      <div className="rh-stage" ref={ref}>
        {near ? <HubScene countries={reach.countries} running={running} narrow={narrow} /> : null}
      </div>
      <p className="rh-label">Applicants from <strong>{reach.totalCountries}+</strong> countries</p>
      <ul className="sr-only">
        {reach.countries.map((c) => <li key={c.name}>{c.name}: {fmt(c.count)}</li>)}
      </ul>
    </section>
  );
}
