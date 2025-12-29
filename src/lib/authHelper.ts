import { User } from "firebase/auth";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { AppRouterInstance } from "next/dist/shared/lib/app-router-context.shared-runtime";

export const syncUserAndRedirect = async (
  user: User,
  router: AppRouterInstance
) => {
  const userRef = doc(db, "users", user.uid);
  const snap = await getDoc(userRef);

  // Chưa có user → tạo mới
  if (!snap.exists()) {
    await setDoc(userRef, {
      email: user.email,
      displayName: user.displayName || "",
      role: "user", // default
      createdAt: serverTimestamp(),
      provider: user.providerData[0]?.providerId || "password",
    });

    router.push("/dashboard");
    return;
  }

  // Đã có → kiểm tra role
  const role = snap.data().role;

  if (role === "admin") {
    router.push("/admin");
  } else {
    router.push("/dashboard");
  }
};
