"use client";

import { useMemo, useState } from "react";

type Wallet = {
  id: string;
  attributes?: {
    label?: string;
    currency?: string;
    blockchain?: string;
  };
};

type ApiResponse = {
  data?: unknown;
  included?: unknown;
  [key: string]: unknown;
};

const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://localhost:3000";

export default function HomePage() {
  const [wallets, setWallets] = useState<Wallet[]>([]);
  const [walletId, setWalletId] = useState("");
  const [label, setLabel] = useState("Order #1001");
  const [trackingId, setTrackingId] = useState(`order-${Date.now()}`);
  const [callbackUrl, setCallbackUrl] = useState("http://localhost:3000/api/coinsbuy/callback");
  const [confirmationsNeeded, setConfirmationsNeeded] = useState("1");
  const [redirectUrl, setRedirectUrl] = useState("http://localhost:3001");
  const [buttonText, setButtonText] = useState("Back to demo");
  const [loadingWallets, setLoadingWallets] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<ApiResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const paymentPageUrl = useMemo(() => {
    const item = result?.data as Record<string, unknown> | undefined;
    const attributes = item?.attributes as Record<string, unknown> | undefined;
    const url = attributes?.payment_page_url;
    return typeof url === "string" ? url : "";
  }, [result]);

  const loadWallets = async () => {
    setLoadingWallets(true);
    setError(null);

    try {
      const response = await fetch(`${backendUrl}/api/coinsbuy/wallets`);
      const json = (await response.json()) as ApiResponse;

      if (!response.ok) {
        throw new Error(JSON.stringify(json));
      }

      const data = (json.data ?? []) as Wallet[];
      setWallets(data);

      if (data.length > 0) {
        setWalletId(data[0].id);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load wallets");
    } finally {
      setLoadingWallets(false);
    }
  };

  const createDeposit = async () => {
    if (!walletId) {
      setError("Select a wallet first.");
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const response = await fetch(`${backendUrl}/api/coinsbuy/deposits`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          walletId,
          label,
          trackingId,
          callbackUrl,
          confirmationsNeeded: Number(confirmationsNeeded),
          paymentPageRedirectUrl: redirectUrl,
          paymentPageButtonText: buttonText,
        }),
      });

      const json = (await response.json()) as ApiResponse;
      if (!response.ok) {
        throw new Error(JSON.stringify(json));
      }

      setResult(json);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Deposit creation failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main>
      <h1>CoinsBuy Sandbox Tester</h1>
      <p className="small">Backend: {backendUrl}</p>

      <section className="card">
        <div className="row">
          <button type="button" className="secondary" onClick={loadWallets} disabled={loadingWallets}>
            {loadingWallets ? "Loading wallets..." : "Load Wallets"}
          </button>
        </div>

        <div className="grid" style={{ marginTop: 12 }}>
          <div>
            <label htmlFor="wallet">Wallet</label>
            <select id="wallet" value={walletId} onChange={(e) => setWalletId(e.target.value)}>
              <option value="">Select wallet</option>
              {wallets.map((wallet) => (
                <option key={wallet.id} value={wallet.id}>
                  {wallet.id} - {wallet.attributes?.label ?? "No label"}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="label">Label</label>
            <input id="label" value={label} onChange={(e) => setLabel(e.target.value)} />
          </div>

          <div>
            <label htmlFor="trackingId">Tracking ID</label>
            <input id="trackingId" value={trackingId} onChange={(e) => setTrackingId(e.target.value)} />
          </div>

          <div>
            <label htmlFor="confirmations">Confirmations Needed</label>
            <input
              id="confirmations"
              value={confirmationsNeeded}
              onChange={(e) => setConfirmationsNeeded(e.target.value)}
            />
          </div>

          <div>
            <label htmlFor="callback">Callback URL</label>
            <input id="callback" value={callbackUrl} onChange={(e) => setCallbackUrl(e.target.value)} />
          </div>

          <div>
            <label htmlFor="redirect">Payment Redirect URL</label>
            <input id="redirect" value={redirectUrl} onChange={(e) => setRedirectUrl(e.target.value)} />
          </div>

          <div>
            <label htmlFor="buttonText">Payment Page Button Text</label>
            <input id="buttonText" value={buttonText} onChange={(e) => setButtonText(e.target.value)} />
          </div>
        </div>

        <div className="row" style={{ marginTop: 12 }}>
          <button type="button" onClick={createDeposit} disabled={submitting}>
            {submitting ? "Creating deposit..." : "Create Deposit"}
          </button>
        </div>
      </section>

      {error ? (
        <section className="card">
          <strong>Error</strong>
          <p className="small">{error}</p>
        </section>
      ) : null}

      {result ? (
        <section className="card">
          <strong>API Response</strong>
          <pre className="pre">{JSON.stringify(result, null, 2)}</pre>
          {paymentPageUrl ? (
            <p>
              <a href={paymentPageUrl} target="_blank" rel="noreferrer">
                Open CoinsBuy Payment Page
              </a>
            </p>
          ) : null}
        </section>
      ) : null}
    </main>
  );
}
