"use client";

import { useEffect, useState } from "react";
import { getAuth, onAuthStateChanged, User } from "firebase/auth";
import {
  doc,
  getDoc,
  updateDoc,
  serverTimestamp,
  Timestamp,
} from "firebase/firestore";
import { db } from "@/lib/firebase";

/* ================= TYPES ================= */
type InvoiceStatus = "paid" | "unpaid";

type Invoice = {
  id: string;
  orderId: string;
  orderCode: string;
  request?: string;
  amount: number;
  status: InvoiceStatus;
  createdAt: Timestamp;
  paidAt?: Timestamp;
};

type Wallet = {
  balance: number;
  totalTopup: number;
};

type UserDoc = {
  wallet?: Wallet;
  invoices?: Invoice[];
};

/* ================= PAGE ================= */
export default function InvoicePage() {
  const auth = getAuth();

  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [invoices, setInvoices] = useState<Invoice[]>([]);

  /* ===== AUTH ===== */
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
    });
    return () => unsub();
  }, [auth]);

  /* ===== FETCH INVOICES FROM USER ===== */
  useEffect(() => {
    if (!user) return;

    const fetchInvoices = async () => {
      const ref = doc(db, "users", user.uid);
      const snap = await getDoc(ref);
      if (!snap.exists()) return;

      const data = snap.data() as UserDoc;
      const list = data.invoices ?? [];

      const sorted = list.slice().sort((a, b) => {
        if (a.status !== b.status) {
          return a.status === "unpaid" ? -1 : 1;
        }
        return b.createdAt.toMillis() - a.createdAt.toMillis();
      });

      setInvoices(sorted);
    };

    fetchInvoices();
  }, [user]);

  /* ===== PAY INVOICE ===== */
  const payInvoice = async (invoiceId: string) => {
    if (!user) return;

    const userRef = doc(db, "users", user.uid);
    const snap = await getDoc(userRef);
    if (!snap.exists()) return;

    const data = snap.data() as UserDoc;
    const wallet = data.wallet;
    const invoices = data.invoices ?? [];

    const idx = invoices.findIndex(
      (i) => i.id === invoiceId
    );
    if (idx === -1) return;

    const invoice = invoices[idx];

    const ok = confirm(
      `Xác nhận thanh toán invoice cho đơn ${invoice.orderCode}?\n` +
        `Số tiền: $${invoice.amount}`
    );
    if (!ok) return;

    if (!wallet || wallet.balance < invoice.amount) {
      alert("Số dư không đủ");
      return;
    }

    /* ===== UPDATE WALLET ===== */
    const newWallet: Wallet = {
      ...wallet,
      balance: wallet.balance - invoice.amount,
    };

    /* ===== UPDATE INVOICE ===== */
    const updatedInvoice: Invoice = {
      ...invoice,
      status: "paid",
      paidAt: Timestamp.now(),
    };

    const newInvoices = [...invoices];
    newInvoices[idx] = updatedInvoice;

    /* ===== FIREBASE UPDATE ===== */
    await updateDoc(userRef, {
      wallet: {
        ...newWallet,
        updatedAt: serverTimestamp(),
      },
      invoices: newInvoices,
    });

    /* ===== UPDATE ORDER STATUS → HOÀN TẤT ===== */
    await updateDoc(doc(db, "orders", invoice.orderId), {
      status: "Hoàn tất",
      updatedAt: serverTimestamp(),
    });

    setInvoices((prev) =>
      prev.map((i) =>
        i.id === invoiceId ? updatedInvoice : i
      )
    );

    alert("Thanh toán thành công");
  };

  /* ===== RENDER ===== */
  if (loading) return <div className="p-6">Loading…</div>;
  if (!user) return <div className="p-6">Please login</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold text-orange-600">
          WH Invoices
        </h1>
        <button className="px-4 py-2 bg-orange-500 text-white rounded-md">
          Export
        </button>
      </div>

      <div className="bg-white border rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="p-3 text-left">Number</th>
              <th className="p-3 text-left">Request</th>
              <th className="p-3 text-left">Amount</th>
              <th className="p-3 text-left">Status</th>
              <th className="p-3 text-left">Date</th>
              <th className="p-3"></th>
            </tr>
          </thead>
          <tbody>
            {invoices.length === 0 && (
              <tr>
                <td colSpan={6} className="p-10 text-center text-gray-400">
                  No data
                </td>
              </tr>
            )}

            {invoices.map((inv) => (
              <tr key={inv.id} className="border-t">
                <td className="p-3">{inv.orderCode}</td>
                <td className="p-3">{inv.request}</td>
                <td className="p-3">${inv.amount}</td>
                <td className="p-3">
                  <span
                    className={`px-2 py-1 rounded-full text-xs ${
                      inv.status === "unpaid"
                        ? "bg-red-100 text-red-600"
                        : "bg-green-100 text-green-600"
                    }`}
                  >
                    {inv.status}
                  </span>
                </td>
                <td className="p-3">
                  {inv.createdAt.toDate().toLocaleDateString("vi-VN")}
                </td>
                <td className="p-3 text-right">
                  {inv.status === "unpaid" && (
                    <button
                      onClick={() => payInvoice(inv.id)}
                      className="px-3 py-1 bg-orange-500 text-white rounded text-xs"
                    >
                      Pay
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
