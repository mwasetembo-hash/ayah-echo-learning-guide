import { Check, Copy, ExternalLink, Heart } from "lucide-react";
import { useState } from "react";

export const DONATION_WALLET = "TB1dNhUGgPRPPCfKBNgE5BsikzADRL5C8F";
export const PAYPAL_EMAIL = "mwaserobison@gmail.com";

export function SupportApp() {
  const [copied, setCopied] = useState("");
  const [error, setError] = useState("");
  async function copy(value: string) {
    try { await navigator.clipboard.writeText(value); setCopied(value); setError(""); }
    catch { setError("Copy is unavailable in this browser. Select and copy the details below."); }
  }
  return <section className="extras-section support-section" id="support" aria-labelledby="support-title">
    <span className="section-kicker"><Heart size={14} /> Keep learning open</span>
    <h2 id="support-title">Support the journey.</h2>
    <p>Donations are optional. All 114 surahs remain free to read and study.</p>
    <div className="support-grid">
      <article className="support-card">
        <span className="network-tag">USDT · TRON / TRC20 ONLY</span>
        <h3>Give with USDT</h3>
        <p>Send USDT using the TRON (TRC20) network. Other tokens or networks may result in permanent loss.</p>
        <label className="wallet-field">Donation address<input aria-label="USDT TRC20 donation address" readOnly value={DONATION_WALLET} onFocus={(event) => event.currentTarget.select()} /></label>
        <button type="button" className="button-primary" onClick={() => void copy(DONATION_WALLET)}>{copied === DONATION_WALLET ? <Check size={15} /> : <Copy size={15} />}{copied === DONATION_WALLET ? "Address copied" : "Copy wallet address"}</button>
        <small>Minimum deposit shown by Binance: more than 0.01 USDT. Check the current minimum and all 34 address characters before sending. Transfers are irreversible.</small>
      </article>
      <article className="support-card">
        <span className="network-tag">PAYPAL</span>
        <h3>Give with PayPal</h3>
        <p>Choose your donation amount on PayPal. Confirm the recipient before completing your payment.</p>
        <label className="wallet-field">PayPal recipient<input aria-label="PayPal donation recipient" readOnly value={PAYPAL_EMAIL} onFocus={(event) => event.currentTarget.select()} /></label>
        <a className="button-primary" href={`https://www.paypal.com/cgi-bin/webscr?cmd=_donations&business=${encodeURIComponent(PAYPAL_EMAIL)}&item_name=The%20Holy%20Quran%20App&currency_code=USD`} target="_blank" rel="noopener noreferrer">Donate with PayPal <ExternalLink size={15} /></a>
        <button type="button" className="text-button" onClick={() => void copy(PAYPAL_EMAIL)}><Copy size={14} />{copied === PAYPAL_EMAIL ? "Email copied" : "Copy PayPal email"}</button>
        <small>Availability depends on the recipient’s PayPal account and your country. If the donation page is unavailable, use the recipient email in PayPal.</small>
      </article>
    </div>
    <p className="extras-note" role="status">{error || (copied ? "Donation details copied. This does not confirm a payment." : "Donations go directly to the provided wallet or PayPal recipient. This app does not verify or confirm transfers.")}</p>
  </section>;
}