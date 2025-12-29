"use client";

import { useEffect, useState } from "react";
import { getAuth, onAuthStateChanged, User } from "firebase/auth";
import {
  doc,
  getDoc,
  updateDoc,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "@/lib/firebase";

/* ===== TYPES ===== */
type Wallet = {
  balance: number;
  totalTopup: number;
  walletNumber: string;
};

export default function WalletPage() {
  const auth = getAuth();

  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [openTopup, setOpenTopup] = useState(false);

  // topup form
  const [amount, setAmount] = useState("");
 
  const [message, setMessage] = useState("");

  /* ===== AUTH ===== */
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthLoading(false);
    });
    return () => unsub();
  }, [auth]);

  /* ===== LOAD WALLET ===== */
  useEffect(() => {
    if (!user) return;

    const loadWallet = async () => {
      const ref = doc(db, "users", user.uid);
      const snap = await getDoc(ref);
      if (!snap.exists()) return;

      const data = snap.data();

      if (!data.wallet) {
        const initWallet: Wallet = {
          balance: 0,
          totalTopup: 0,
          walletNumber: Date.now().toString(),
        };

        await updateDoc(ref, {
          wallet: {
            ...initWallet,
            updatedAt: serverTimestamp(),
          },
        });

        setWallet(initWallet);
      } else {
        setWallet(data.wallet as Wallet);
      }
    };

    loadWallet();
  }, [user]);

  /* ===== TOPUP ===== */
  const submitTopup = async () => {
    if (!user || !wallet) return;

    const money = Number(amount);
    if (money < 20) {
      alert("Minimum topup is 20 USD");
      return;
    }

    const newWallet: Wallet = {
      balance: wallet.balance + money,
      totalTopup: wallet.totalTopup + money,
      walletNumber: wallet.walletNumber,
    };

    await updateDoc(doc(db, "users", user.uid), {
      wallet: {
        ...newWallet,
        updatedAt: serverTimestamp(),
      },
    });

    setWallet(newWallet);
    setAmount("");

    setMessage("");
    setOpenTopup(false);
  };

  if (authLoading) return <div className="p-6">Checking authentication…</div>;
  if (!user) return <div className="p-6">Please login</div>;
  if (!wallet) return <div className="p-6">Loading wallet…</div>;

  return (
    <div className="space-y-6">
      {/* ===== HEADER ===== */}
      <div className="flex items-center gap-2 text-orange-600 font-semibold">
        <span>»</span>
        <h1 className="text-lg">ASL Wallet</h1>
      </div>

      {/* ===== TOP CARDS ===== */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* E-WALLET */}
        <div className="bg-white border rounded-xl p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="font-semibold">E-Wallet</h2>
            <button
              onClick={() => setOpenTopup(true)}
              className="px-4 py-2 bg-orange-500 text-white rounded-md text-sm"
            >
              Topup
            </button>
          </div>

          <InfoRow label="Wallet number" value={wallet.walletNumber} />
          <InfoRow label="Total topup" value={`$ ${wallet.totalTopup}`} />
          <InfoRow
            label="Balance"
            value={`$ ${wallet.balance}`}
            highlight
          />
        </div>

        {/* CREDIT – MOCK */}
        <div className="bg-white border rounded-xl p-6 opacity-80">
          <h2 className="font-semibold mb-4">Credit</h2>
          <InfoRow label="Limit" value="$ 0" />
          <InfoRow label="Remain" value="$ 0" />
          <InfoRow label="Unpaid" value="$ 0" />
          <InfoRow label="Expired day" value="N/A" />
          <InfoRow label="Expired date" value="N/A" />
        </div>
      </div>

      {/* ===== TABS ===== */}
      <div className="flex gap-4 border-b">
        <button className="pb-2 border-b-2 border-orange-500 text-orange-600 font-medium">
          Transactions
        </button>
        <button className="pb-2 text-gray-500">
          Topup request
        </button>
      </div>

      {/* ===== FILTER BAR (MOCK) ===== */}
      <div className="flex flex-wrap items-center gap-3">
        <input
          placeholder="Search by order ID, transaction ID…"
          className="px-3 py-2 border rounded-md text-sm w-64"
        />
        <input
          type="date"
          className="px-3 py-2 border rounded-md text-sm"
        />
        <span>→</span>
        <input
          type="date"
          className="px-3 py-2 border rounded-md text-sm"
        />
        <select className="px-3 py-2 border rounded-md text-sm">
          <option>Filter by status</option>
        </select>
        <button className="px-3 py-2 bg-orange-500 text-white rounded-md">
          Search
        </button>

        <div className="ml-auto">
          <button className="px-4 py-2 border rounded-md text-sm">
            Export
          </button>
        </div>
      </div>

      {/* ===== TABLE (EMPTY MOCK) ===== */}
      <div className="bg-white border rounded-xl p-10 text-center text-gray-400">
        No data
      </div>

      {/* ===== TOPUP MODAL ===== */}
      {openTopup && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl w-full max-w-lg p-6 space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="font-semibold">Topup request</h2>
              <button onClick={() => setOpenTopup(false)}>✕</button>
            </div>


            <Input
              label="Amount (USD)"
              type="number"
              value={amount}
              onChange={setAmount}
            />

            <div>
              <label className="text-sm block mb-1">Message</label>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full border rounded-md px-3 py-2 text-sm"
              />
            </div>

            <div className="flex justify-end gap-2 pt-3">
              <button
                onClick={() => setOpenTopup(false)}
                className="px-4 py-2 border rounded-md text-sm"
              >
                Cancel
              </button>
              <button
                onClick={submitTopup}
                className="px-4 py-2 bg-orange-500 text-white rounded-md text-sm"
              >
                Submit
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ===== UI ===== */
function InfoRow({
  label,
  value,
  highlight,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div className="flex justify-between py-2 border-b last:border-b-0 text-sm">
      <span className="text-gray-500">{label}</span>
      <span
        className={`font-medium ${
          highlight ? "text-green-600" : "text-black"
        }`}
      >
        {value}
      </span>
    </div>
  );
}

function Input({
  label,
  value,
  onChange,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
}) {
  return (
    <div>
      <label className="text-sm block mb-1">{label}</label>
      <input
        value={value}
        type={type}
        onChange={(e) => onChange(e.target.value)}
        className="w-full border rounded-md px-3 py-2 text-sm"
      />
    </div>
  );
}
