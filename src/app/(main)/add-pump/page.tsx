import type { Metadata } from "next";

import { AddPumpWizard } from "@/features/pumps/components/AddPumpWizard";

export const metadata: Metadata = {
  title: "Add a Fuel Station",
  description: "Submit a new fuel station to the FuelFinder directory.",
};

export default function AddPumpPage() {
  return (
    <main className="container mx-auto max-w-4xl px-4 py-8">
      <AddPumpWizard />
    </main>
  );
}
