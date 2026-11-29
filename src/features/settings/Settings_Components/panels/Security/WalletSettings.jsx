import React, { useState, useEffect } from "react";
import { soundEngine } from "@/core/audio/soundEngine";
import { SettingsPanel, SettingsGroup, SettingsRow, ToggleSwitch } from "../../SettingsPanel";

const WALLET_KEY = "macweb_wallet_v1";

export const WalletSettings = () => {
  const [wallet, setWallet] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(WALLET_KEY) || "null");
      if (saved) return saved;
    } catch {}
    return { handoff: true, cards: [] };
  });
  const [labelInput, setLabelInput] = useState("");

  useEffect(() => {
    try {
      localStorage.setItem(WALLET_KEY, JSON.stringify(wallet));
    } catch {}
  }, [wallet]);

  const handleAddCard = (e) => {
    e.preventDefault();
    const label = labelInput.trim() || "Apple Cash (Demo)";
    soundEngine.playClick();
    setWallet((prev) => ({
      ...prev,
      cards: [
        ...prev.cards,
        { id: `card-${Date.now()}`, label, last4: String(Math.floor(1000 + Math.random() * 9000)) },
      ],
    }));
    setLabelInput("");
  };

  return (
    <SettingsPanel
      title="Wallet & Apple Pay"
      description="Manage simulated demo payment cards and Apple Pay Handoff preferences."
      icon="wallet"
    >
      <SettingsGroup label="Payment Cards (Local Demo)">
        {wallet.cards.length === 0 ? (
          <div style={{ padding: "0.9rem", fontSize: "0.82rem", opacity: 0.7 }}>
            No demo cards added yet. Add a simulated card below for testing.
          </div>
        ) : (
          wallet.cards.map((card) => (
            <SettingsRow key={card.id} label={card.label} description={`•••• ${card.last4}`}>
              <button
                type="button"
                className="ctrl-button"
                style={{ color: "#ff453a" }}
                onClick={() => {
                  soundEngine.playClick();
                  setWallet((prev) => ({ ...prev, cards: prev.cards.filter((c) => c.id !== card.id) }));
                }}
              >
                Remove
              </button>
            </SettingsRow>
          ))
        )}
        <form onSubmit={handleAddCard} style={{ padding: "0.75rem 0.9rem", display: "flex", gap: "0.45rem" }}>
          <input
            type="text"
            className="ctrl-select"
            style={{ flex: 1, backgroundImage: "none", paddingRight: "0.65rem" }}
            placeholder="Demo card label (e.g. Transit Pass)"
            value={labelInput}
            onChange={(e) => setLabelInput(e.target.value)}
          />
          <button
            type="submit"
            className="ctrl-button"
            style={{ background: "var(--accent-color, #0a84ff)", color: "#fff", borderColor: "transparent" }}
          >
            Add Demo Card
          </button>
        </form>
        <ToggleSwitch
          label="Allow Handoff with nearby devices"
          checked={Boolean(wallet.handoff)}
          onChange={(e) => {
            soundEngine.playClick();
            setWallet((prev) => ({ ...prev, handoff: e.target.checked }));
          }}
        />
      </SettingsGroup>
    </SettingsPanel>
  );
};
