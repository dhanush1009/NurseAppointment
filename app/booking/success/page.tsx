import { Suspense } from "react";
import SuccessPage from "./SuccessPage";

export const metadata = {
  title: "Appointment Submitted – SSP Nursing Care Services",
  description: "Your appointment has been successfully submitted.",
};

export default function SuccessLayout() {
  return (
    <Suspense
      fallback={
        <div
          style={{
            minHeight: "100vh",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "var(--text-muted)",
          }}
        >
          Loading...
        </div>
      }
    >
      <SuccessPage />
    </Suspense>
  );
}
