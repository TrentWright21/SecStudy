"use client";
import { useState } from "react";
import { ArrowRight, Check, RotateCcw, X } from "lucide-react";
import { Button, cn } from "@/components/ui";

/**
 * Day 3 visual: one web request from a laptop to a server.
 *
 * Part 1: the learner wraps the browser's data in the right order (TCP, then
 * IP, then Ethernet). Part 2: the frame crosses a switch, a router, a
 * firewall and a web application firewall and reaches the server; at each stop
 * the learner says which part of the frame that device acts on. The panel at
 * the top shows the headers as they arrive at the current stop (ARRIVING), so
 * the learner sees the MAC addresses change at the router and the source
 * address and port change where NAT happens.
 *
 * The organization, names and addresses are invented. Addresses are from the
 * private 10.0.0.0/8 block and the documentation blocks.
 */

const LAPTOP = { ip: "10.44.7.25", mac: "laptop MAC", port: 51514 };
const GATEWAY = { ip: "10.44.7.1", mac: "gateway MAC" };
/** The office's public address and the source port its NAT gives this connection. */
const PUBLIC_IP = "198.51.100.44";
const NAT_PORT = 40212;
const SERVER = { ip: "203.0.113.61", port: 443, name: "portal.harborlight.example" };

interface Wrapper {
  id: "tcp" | "ip" | "eth";
  /** OSI layer number and name. */
  layer: string;
  /** What the data is called once this wrapper is on. */
  unit: string;
  label: string;
  detail: string;
  /** Shown when this wrapper is picked at the right moment. */
  right: string;
  /** Shown when it is picked too early. */
  early: string;
}

const WRAPPERS: Wrapper[] = [
  {
    id: "tcp",
    layer: "Layer 4, transport",
    unit: "segment",
    label: "TCP header",
    detail: `source port ${LAPTOP.port}, destination port ${SERVER.port}`,
    right: "Ports come first: they name the program at each end. The data plus a TCP header is a segment.",
    early: "",
  },
  {
    id: "ip",
    layer: "Layer 3, network",
    unit: "packet",
    label: "IP header",
    detail: `source ${LAPTOP.ip}, destination ${SERVER.ip}`,
    right: "IP addresses name the two hosts, however many networks lie between them. The segment plus an IP header is a packet.",
    early: "Not yet. IP carries a transport segment, so the TCP header has to be on first.",
  },
  {
    id: "eth",
    layer: "Layer 2, data link",
    unit: "frame",
    label: "Ethernet header",
    detail: `source ${LAPTOP.mac}, destination ${GATEWAY.mac}`,
    right:
      "MAC addresses name the two interfaces on this one link. The server is on another network, so the frame is addressed to the default gateway, not to the server. The packet plus an Ethernet header is a frame.",
    early: "Not yet. A frame carries a finished packet, so it is the last wrapper to go on and the first to come off.",
  },
];

/** Shown in a shuffled-looking but fixed order, so the order of the buttons does not give the sequence away. */
const WRAP_BUTTONS: Wrapper["id"][] = ["ip", "eth", "tcp"];

interface Option {
  id: "mac" | "ip" | "l4" | "l7";
  text: string;
}
const READS: Option[] = [
  { id: "mac", text: "The frame header: the destination MAC address" },
  { id: "ip", text: "The packet header: the destination IP address" },
  { id: "l4", text: "The packet and segment headers: IP addresses, protocol and ports" },
  { id: "l7", text: "The application data: the HTTP request itself" },
];
const DELIVERS: { id: string; text: string }[] = [
  { id: "mac", text: "The destination MAC address" },
  { id: "ip", text: "The destination IP address" },
  { id: "port", text: "The destination port" },
  { id: "sport", text: "The source port" },
];

interface Stop {
  device: string;
  layer: string;
  question: string;
  options: { id: string; text: string }[];
  answer: string;
  why: string;
  /** What the frame looks like when it leaves this stop. */
  after: string;
}

const STOPS: Stop[] = [
  {
    device: "Access switch",
    layer: "Layer 2",
    question: "The frame arrives on a switch port. What does a Layer 2 switch read to decide which port to send it out of?",
    options: READS,
    answer: "mac",
    why: "A Layer 2 switch forwards on the destination MAC address and sends the frame only toward that interface. It does not look at the IP addresses or ports inside.",
    after: "Unchanged. The same frame leaves on the port that leads to the gateway.",
  },
  {
    device: "Router (the laptop's default gateway)",
    layer: "Layer 3",
    question: "The gateway takes the frame off the wire. What does a router read to decide where the packet goes next?",
    options: READS,
    answer: "ip",
    why: "A router connects networks and forwards on the destination IP address. It removes the frame it received and builds a new one for the next link, so MAC addresses change at every router and IP addresses do not.",
    after: "A new frame for the next link: the MAC addresses are now the router's and the firewall's. The packet inside is untouched.",
  },
  {
    device: "Perimeter firewall (stateful packet filter, with NAT)",
    layer: "Layers 3 and 4",
    question: "The firewall's rule says: allow TCP from the office network to any address on port 443. What does it compare with that rule?",
    options: READS,
    answer: "l4",
    why: "A packet filter decides on source and destination IP address, protocol and ports. A stateful one also records the connection, so the server's replies are let back in without a rule of their own. It does not read the request, and here it could not: TLS encrypts it.",
    after: `The connection is now in the firewall's state table. This firewall is also where the office meets the internet, so NAT happens here: the private source ${LAPTOP.ip} port ${LAPTOP.port} becomes the public ${PUBLIC_IP} port ${NAT_PORT}, and the firewall keeps the mapping so the reply can be sent back to the laptop.`,
  },
  {
    device: "Web application firewall, in front of the server",
    layer: "Layer 7",
    question: "TLS ends at this device, so it sees the request decrypted. What does a web application firewall inspect that the perimeter firewall did not?",
    options: READS,
    answer: "l7",
    why: "A Layer 7 firewall understands the application protocol. It can block a request that carries an injection attempt even though the addresses and port are exactly what the Layer 4 rule allows.",
    after: "Nothing in the request is blocked, so the firewall sends it on over its own connection to the web server. A device that receives requests on a server's behalf like this is a reverse proxy.",
  },
  {
    device: "Web server",
    layer: "Layer 4",
    question: "The packet has reached the server's host. Several programs are running on it. What tells the operating system which program gets the data?",
    options: DELIVERS,
    answer: "port",
    why: `The destination port. The web server program listens on port ${SERVER.port} for HTTPS, so data arriving for that port goes to it. A reply swaps each pair: the source address and port of a request are the destination of its reply.`,
    after: "Frame off, packet off, segment off: the server unwraps in the reverse order of the laptop's wrapping and reads the request.",
  },
];

/** The headers as they arrive at each stop, where they differ from what the laptop built. */
const ARRIVING: Partial<Record<Wrapper["id"] | "data", string>>[] = [
  {},
  {},
  { eth: "source router MAC, destination firewall MAC" },
  { eth: "rewritten at every router on the way", ip: `source ${PUBLIC_IP}, destination ${SERVER.ip}`, tcp: `source port ${NAT_PORT}, destination port ${SERVER.port}` },
  {
    eth: "new for this last link",
    ip: "source: the web application firewall, destination: the web server",
    tcp: `source port chosen by that firewall, destination port ${SERVER.port}`,
    data: "GET /appointments (encrypted again for this last hop)",
  },
];

const TOTAL = WRAPPERS.length + STOPS.length;

export function PacketJourney() {
  const [wrapped, setWrapped] = useState(0);
  const [wrapMsg, setWrapMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [stop, setStop] = useState(0);
  const [pick, setPick] = useState<string | null>(null);
  /** Steps answered wrongly at least once. A step counts as right only when the first answer was right. */
  const [missed, setMissed] = useState<Set<string>>(new Set());

  const wrapping = wrapped < WRAPPERS.length;
  const finished = !wrapping && stop >= STOPS.length;
  const firstTry = TOTAL - missed.size;

  const miss = (key: string) => setMissed((m) => new Set(m).add(key));

  const wrap = (id: Wrapper["id"]) => {
    const next = WRAPPERS[wrapped];
    if (id === next.id) {
      setWrapped(wrapped + 1);
      setWrapMsg({ ok: true, text: next.right });
    } else {
      miss(`wrap-${wrapped}`);
      setWrapMsg({ ok: false, text: WRAPPERS.find((w) => w.id === id)?.early ?? "" });
    }
  };

  const answer = (id: string) => {
    if (pick !== null) return;
    setPick(id);
    if (id !== STOPS[stop].answer) miss(`stop-${stop}`);
  };

  const restart = () => {
    setWrapped(0);
    setWrapMsg(null);
    setStop(0);
    setPick(null);
    setMissed(new Set());
  };

  const on = WRAPPERS.slice(0, wrapped);
  const unit = wrapped === 0 ? "data" : `a ${WRAPPERS[wrapped - 1].unit}`;
  const current = STOPS[stop];
  /** What differs, at this stop, from the frame the laptop built. Nothing while wrapping or once the journey is over. */
  const arriving = !wrapping && !finished ? ARRIVING[stop] : {};
  const panelTitle = wrapping ? `Built so far: ${unit}` : finished ? "The frame as the laptop sent it" : `On the wire, arriving at stop ${stop + 1}: a frame`;

  return (
    <div className="space-y-5" data-testid="packet-journey">
      <p className="text-sm text-muted">
        A receptionist at Harborlight Dental opens <span className="font-mono text-xs">https://{SERVER.name}</span>. DNS has already answered: the server is{" "}
        <span className="font-mono text-xs">{SERVER.ip}</span>. The laptop is <span className="font-mono text-xs">{LAPTOP.ip}</span> and its default gateway is{" "}
        <span className="font-mono text-xs">{GATEWAY.ip}</span>.
      </p>

      {/* The unit being built: outermost wrapper first, the data innermost. */}
      <div aria-label={panelTitle} className="rounded-lg border border-border bg-surface-2 p-3" data-testid="pdu">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">{panelTitle}</p>
        <div className="flex flex-wrap items-stretch gap-1.5 text-xs">
          {[...on].reverse().map((w) => (
            <div key={w.id} className={cn("rounded-md border px-2.5 py-1.5", arriving[w.id] ? "border-warning/60 bg-warning/10" : "border-accent/40 bg-accent/10")} data-testid={`pdu-${w.id}`}>
              <p className="font-medium">
                {w.label}
                {arriving[w.id] && <span className="font-normal text-warning"> (changed)</span>}
              </p>
              <p className="font-mono text-[11px] text-muted">{arriving[w.id] ?? w.detail}</p>
            </div>
          ))}
          <div className={cn("rounded-md border px-2.5 py-1.5", arriving.data ? "border-warning/60 bg-warning/10" : "border-border bg-surface")} data-testid="pdu-data">
            <p className="font-medium">
              HTTP request
              {arriving.data && <span className="font-normal text-warning"> (changed)</span>}
            </p>
            <p className="font-mono text-[11px] text-muted">{arriving.data ?? "GET /appointments (encrypted by TLS)"}</p>
          </div>
        </div>
      </div>

      {wrapping && (
        <div className="space-y-3">
          <p className="text-sm font-medium">
            Part 1 of 2: wrap it. Step {wrapped + 1} of {WRAPPERS.length}: which header does the laptop add next?
          </p>
          <div className="flex flex-wrap gap-2">
            {WRAP_BUTTONS.map((id) => {
              const w = WRAPPERS.find((x) => x.id === id)!;
              const done = on.some((x) => x.id === id);
              return (
                <Button key={id} variant="secondary" disabled={done} onClick={() => wrap(id)} data-testid={`wrap-${id}`}>
                  {w.label} <span className="text-xs text-muted">({w.layer})</span>
                </Button>
              );
            })}
          </div>
        </div>
      )}

      {wrapMsg && (wrapping || stop === 0) && pick === null && (
        <p role="status" className={cn("flex gap-2 rounded-lg px-3 py-2 text-sm", wrapMsg.ok ? "bg-success/10" : "bg-danger/10")}>
          {wrapMsg.ok ? <Check className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden /> : <X className="mt-0.5 h-4 w-4 shrink-0 text-danger" aria-hidden />}
          <span>{wrapMsg.text}</span>
        </p>
      )}

      {!wrapping && !finished && (
        <div className="space-y-3">
          <ol className="flex flex-wrap items-center gap-1.5 text-xs" aria-label="Path of the frame">
            <li className="rounded-md bg-surface-2 px-2 py-1">Laptop</li>
            {STOPS.map((s, i) => (
              <li key={s.device} className="flex items-center gap-1.5">
                <ArrowRight className="h-3 w-3 text-muted" aria-hidden />
                <span
                  aria-current={i === stop ? "step" : undefined}
                  className={cn("rounded-md px-2 py-1", i < stop ? "bg-success/15" : i === stop ? "bg-accent/20 font-medium" : "bg-surface-2 text-muted")}
                >
                  {s.device.split(" (")[0].split(",")[0]}
                </span>
              </li>
            ))}
          </ol>
          <p className="text-sm font-medium">
            Part 2 of 2: follow it. Stop {stop + 1} of {STOPS.length}: {current.device} <span className="font-normal text-muted">({current.layer})</span>
          </p>
          <p className="text-sm">{current.question}</p>
          <div className="grid gap-2">
            {current.options.map((o) => {
              const chosen = pick === o.id;
              const isAnswer = o.id === current.answer;
              return (
                <button
                  key={o.id}
                  onClick={() => answer(o.id)}
                  disabled={pick !== null}
                  data-testid={`read-${o.id}`}
                  className={cn(
                    "rounded-lg border px-3 py-2 text-left text-sm transition-colors",
                    pick === null && "border-border hover:bg-surface-2",
                    pick !== null && isAnswer && "border-success bg-success/10",
                    pick !== null && chosen && !isAnswer && "border-danger bg-danger/10",
                    pick !== null && !chosen && !isAnswer && "border-border opacity-60",
                  )}
                >
                  {o.text}
                  {pick !== null && isAnswer && <span className="sr-only"> (correct)</span>}
                  {pick !== null && chosen && !isAnswer && <span className="sr-only"> (your answer, not correct)</span>}
                </button>
              );
            })}
          </div>
          {pick !== null && (
            <div role="status" className="space-y-2 rounded-lg bg-surface-2 p-3 text-sm">
              <p>
                <span className="font-medium">{pick === current.answer ? "Correct." : "Not this one."}</span> {current.why}
              </p>
              <p className="text-muted">
                <span className="font-medium text-text">Leaving this stop:</span> {current.after}
              </p>
              <Button
                size="sm"
                onClick={() => {
                  setStop(stop + 1);
                  setPick(null);
                }}
                data-testid="journey-next"
              >
                {stop + 1 < STOPS.length ? "Next stop" : "Finish"}
              </Button>
            </div>
          )}
        </div>
      )}

      {finished && (
        <div className="space-y-3 rounded-lg border border-border p-4" role="status" data-testid="journey-score">
          <p className="font-medium">
            {firstTry} of {TOTAL} steps right on the first try.
          </p>
          <ul className="list-disc space-y-1 pl-5 text-sm text-muted">
            <li>Wrapping order going down: data, segment (ports), packet (IP addresses), frame (MAC addresses). The receiver unwraps in reverse.</li>
            <li>Switch: MAC address. Router: IP address. Layer 4 firewall: addresses, protocol and ports. Layer 7 firewall: the request itself.</li>
            <li>MAC addresses change at every router. The IP addresses stay the same from one end of a connection to the other, except where NAT rewrites them.</li>
          </ul>
          <Button variant="secondary" size="sm" onClick={restart}>
            <RotateCcw className="h-4 w-4" /> Run it again
          </Button>
        </div>
      )}
    </div>
  );
}
